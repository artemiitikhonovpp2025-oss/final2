
document.addEventListener('DOMContentLoaded', () => {
    // 1. Отримання елементів форми
    const form = document.getElementById('feedbackForm');
    const userNameInput = document.getElementById('userName');
    const userEmailInput = document.getElementById('userEmail');
    const userPhoneInput = document.getElementById('userPhone');
    const userMessageInput = document.getElementById('userMessage');
    const userConsentInput = document.getElementById('userConsent');

    // 2. Отримання елементів модального вікна
    const modal = document.getElementById('successModal');
    const modalCard = document.getElementById('modalCard');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const mainContent = document.getElementById('main-content');

    // Якщо форми немає на сторінці — зупиняємо скрипт
    if (!form) return;

    // Регулярні вирази для перевірки
    const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const PHONE_REGEX = /^\+380\d{9}$/;

    // Відслідковування відвіданих полів (Lazy Validation)
    const touchedFields = new Set();
    let lastFocusedElement = null;

    // -------------------------------------------------------------
    // ГРАФІЧНІ СТАНИ ТА ТЕКСТИ ПОМИЛОК
    // -------------------------------------------------------------

    function showError(input, messageText) {
        if (!input) return;
        const errorElement = document.getElementById(`${input.id}Error`);
        
        // Червона рамка та фоновий підтон
        input.classList.add('border-red-500', 'bg-red-50/30');
        input.classList.remove('border-green-500', 'border-stone-300');
        input.setAttribute('aria-invalid', 'true');

        if (errorElement) {
            errorElement.textContent = messageText;
            errorElement.classList.remove('hidden');
        }
    }

    function showSuccess(input) {
        if (!input) return;
        const errorElement = document.getElementById(`${input.id}Error`);
        
        // Зелена рамка при успіху
        input.classList.add('border-green-500');
        input.classList.remove('border-red-500', 'bg-red-50/30', 'border-stone-300');
        input.setAttribute('aria-invalid', 'false');

        if (errorElement) {
            errorElement.textContent = '';
            errorElement.classList.add('hidden');
        }
    }

    // -------------------------------------------------------------
    // ФУНКЦІЇ ВАЛІДАЦІЇ ДЛЯ КОЖНОГО ПОЛЯ
    // -------------------------------------------------------------

    function validateUserName() {
        if (!userNameInput) return false;
        const val = userNameInput.value.trim();
        if (val.length < 2) {
            showError(userNameInput, "Будь ласка, вкажіть ваше ім'я (не менше 2 символів).");
            return false;
        }
        showSuccess(userNameInput);
        return true;
    }

    function validateUserEmail() {
        if (!userEmailInput) return false;
        const val = userEmailInput.value.trim();
        if (!EMAIL_REGEX.test(val)) {
            showError(userEmailInput, 'Введіть дійсну електронну адресу (наприклад: name@domain.com).');
            return false;
        }
        showSuccess(userEmailInput);
        return true;
    }

    function validateUserPhone() {
        if (!userPhoneInput) return false;
        const val = userPhoneInput.value.trim();
        if (!PHONE_REGEX.test(val)) {
            showError(userPhoneInput, 'Вкажіть номер у форматі +380XXXXXXXXX (рівно 9 цифр після +380).');
            return false;
        }
        showSuccess(userPhoneInput);
        return true;
    }

    function validateUserMessage() {
        if (!userMessageInput) return false;
        const val = userMessageInput.value.trim();
        if (val.length < 10) {
            showError(userMessageInput, 'Текст повідомлення має містити щонайменше 10 символів.');
            return false;
        }
        showSuccess(userMessageInput);
        return true;
    }

    function validateUserConsent() {
        if (!userConsentInput) return false;
        if (!userConsentInput.checked) {
            showError(userConsentInput, 'Необхідно погодитися з політикою конфіденційності.');
            return false;
        }
        showSuccess(userConsentInput);
        return true;
    }

    const validators = {
        userName: validateUserName,
        userEmail: validateUserEmail,
        userPhone: validateUserPhone,
        userMessage: validateUserMessage,
        userConsent: validateUserConsent
    };

    // -------------------------------------------------------------
    // АВТО-МАСКА ВВЕДЕННЯ НОМЕРУ ТЕЛЕФОНУ (+380)
    // -------------------------------------------------------------
    if (userPhoneInput) {
        userPhoneInput.addEventListener('input', () => {
            let digits = userPhoneInput.value.replace(/\D/g, '');

            if (digits.startsWith('0')) {
                digits = '380' + digits;
            } else if (digits.startsWith('80') && digits.length > 2) {
                digits = '3' + digits;
            }

            let formatted = digits ? '+' + digits : '';
            if (formatted.length > 13) {
                formatted = formatted.substring(0, 13);
            }
            
            userPhoneInput.value = formatted;

            if (touchedFields.has('userPhone')) {
                validateUserPhone();
            }
        });
    }

    // -------------------------------------------------------------
    // СЛУХАЧІ ПОДІЙ ВЗАЄМОДІЇ З ПОЛЯМИ (Blur & Input)
    // -------------------------------------------------------------
    const inputs = [userNameInput, userEmailInput, userPhoneInput, userMessageInput, userConsentInput].filter(Boolean);

    inputs.forEach(input => {
        // Перевірка при втраті фокусу
        input.addEventListener('blur', () => {
            touchedFields.add(input.id);
            if (validators[input.id]) {
                validators[input.id]();
            }
        });

        // Жива перевірка при вводі (якщо поле вже відвідувалося)
        if (input.id !== 'userPhone') {
            const eventName = input.type === 'checkbox' ? 'change' : 'input';
            input.addEventListener(eventName, () => {
                if (touchedFields.has(input.id) && validators[input.id]) {
                    validators[input.id]();
                }
            });
        }
    });

    // -------------------------------------------------------------
    // КЕРУВАННЯ МОДАЛЬНИМ ВІКНОМ
    // -------------------------------------------------------------
    function openSuccessModal() {
        if (!modal) return;
        lastFocusedElement = document.activeElement;

        document.body.classList.add('overflow-hidden');
        if (mainContent) mainContent.setAttribute('inert', '');

        modal.classList.remove('hidden');
        requestAnimationFrame(() => {
            modal.classList.remove('opacity-0');
            if (modalCard) {
                modalCard.classList.remove('scale-95');
                modalCard.classList.add('scale-100');
            }
        });

        if (closeModalBtn) {
            setTimeout(() => closeModalBtn.focus(), 100);
        }

        document.addEventListener('keydown', handleModalKeyDown);
        modal.addEventListener('click', handleOverlayClick);
    }

    function closeSuccessModal() {
        if (!modal) return;

        modal.classList.add('opacity-0');
        if (modalCard) {
            modalCard.classList.remove('scale-100');
            modalCard.classList.add('scale-95');
        }

        setTimeout(() => {
            modal.classList.add('hidden');
            document.body.classList.remove('overflow-hidden');
            if (mainContent) mainContent.removeAttribute('inert');

            document.removeEventListener('keydown', handleModalKeyDown);
            modal.removeEventListener('click', handleOverlayClick);

            if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
                lastFocusedElement.focus();
            }
        }, 300);
    }

    function handleModalKeyDown(e) {
        if (e.key === 'Escape' || e.key === 'Esc') {
            e.preventDefault();
            closeSuccessModal();
            return;
        }

        if (e.key === 'Tab') {
            const focusables = modal.querySelectorAll('button, [tabindex]:not([tabindex="-1"])');
            if (focusables.length === 0) return;

            const first = focusables;
            const last = focusables[focusables.length - 1];

            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    }

    function handleOverlayClick(e) {
        if (e.target === modal) {
            closeSuccessModal();
        }
    }

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeSuccessModal);
    }

    // -------------------------------------------------------------
    // ОБРОБКА ВІДПРАВКИ ФОРМИ (SUBMIT)
    // -------------------------------------------------------------
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Позначаємо всі поля як відвідані
        inputs.forEach(input => touchedFields.add(input.id));

        // Запускаємо перевірку всіх полів
        const isUserNameValid = validateUserName();
        const isUserEmailValid = validateUserEmail();
        const isUserPhoneValid = validateUserPhone();
        const isUserMessageValid = validateUserMessage();
        const isUserConsentValid = validateUserConsent();

        const isFormValid = isUserNameValid && 
                            isUserEmailValid && 
                            isUserPhoneValid && 
                            isUserMessageValid && 
                            isUserConsentValid;

        // Якщо є хоча б одна помилка — зупиняємося і фокусуємо перше невалідне поле
        if (!isFormValid) {
            const firstInvalid = inputs.find(input => validators[input.id] && !validators[input.id]());
            if (firstInvalid) {
                firstInvalid.focus();
            }
            return;
        }

        // Успішна відправка: скидаємо форму та відображаємо модалку
        form.reset();
        touchedFields.clear();
        inputs.forEach(input => {
            input.classList.remove('border-green-500', 'border-red-500', 'bg-red-50/30');
            input.classList.add('border-stone-300');
            input.setAttribute('aria-invalid', 'false');
        });

        openSuccessModal();
    });
});
