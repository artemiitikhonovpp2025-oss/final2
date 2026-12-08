

class CraftoriaCalculator {
    // ЦІНОВІ КОНСТАНТИ ТА ТАРИФИ
    static CHEESE_PRICES = {
        classic: 250,
        aged: 320,
        premium: 380,
        palette: 450,
        hutsul: 360
    };

    static WINE_PRICES = {
        none: 0,
        white: 450,
        red: 550,
        duo: 950
    };

    static EXTRA_PRICES = {
        honey: 120,
        nuts: 180,
        board: 250,
        thermo: 60
    };

    static GRAMS_PER_PERSON = 150;

    constructor(containerElement) {
        if (!containerElement) return;

        this.container = containerElement;

        // 1. КЕШУВАННЯ DOM-ЕЛЕМЕНТІВ ПРИ ІНІЦІАЛІЗАЦІЇ
        this.form = this.container.querySelector('[data-calc="form"]') || this.container.querySelector('form');
        this.guestInput = this.container.querySelector('[data-calc="guest-count"]');
        this.guestRange = this.container.querySelector('[data-calc="guest-range"]');
        this.guestDisplay = this.container.querySelector('[data-calc="guest-display"]');
        this.setTypeSelect = this.container.querySelector('[data-calc="set-type"]');

        // Текстові та числові поля виведення
        this.totalWeightEl = this.container.querySelector('[data-calc="total-weight"]');
        this.subtotalPriceEl = this.container.querySelector('[data-calc="subtotal-price"]');
        this.discountBadgeEl = this.container.querySelector('[data-calc="discount-badge"]');
        this.discountAmountEl = this.container.querySelector('[data-calc="discount-amount"]');
        
        // Підсумкова ціна (підтримка як десктопного, так і мобільного sticky-блоку)
        this.totalPriceEls = this.container.querySelectorAll('[data-calc="total-price"]');
        this.orderBtns = this.container.querySelectorAll('[data-calc="order-btn"]');
        this.resetBtn = this.container.querySelector('[data-calc="reset-btn"]');

        // Елементи сповіщення про помилки (Accessibility)
        this.errorBlock = this.container.querySelector('[data-calc="error-block"]');
        this.errorText = this.container.querySelector('[data-calc="error-text"]');

        // Опціональні додаткові товари (чекбокси)
        this.options = {
            honey: this.container.querySelector('[data-calc="option-honey"]'),
            nuts: this.container.querySelector('[data-calc="option-nuts"]'),
            board: this.container.querySelector('[data-calc="option-board"]'),
            thermo: this.container.querySelector('[data-calc="option-thermo"]')
        };

        // 2. ІНІЦІАЛІЗАЦІЯ СТАНУ (STATE DIFFING)
        this.state = {
            guests: null,
            totalWeight: null,
            subtotal: null,
            totalPrice: null,
            discountAmount: null,
            error: null
        };

        this.rafId = null;

        this.initEvents();
        this.requestCalculate();
    }

    /**
     * 3. ДЕЛЕГУВАННЯ ПОДІЙ (EVENT DELEGATION)
     */
    initEvents() {
        if (!this.form) return;

        // Синхронізація слайдера та числового поля введення + виклик розрахунку
        this.form.addEventListener('input', (e) => {
            if (e.target === this.guestRange && this.guestInput) {
                this.guestInput.value = e.target.value;
            } else if (e.target === this.guestInput && this.guestRange) {
                this.guestRange.value = e.target.value;
            }
            this.requestCalculate();
        });

        // Слухач зміни радіокнопок, селектів та чекбоксів
        this.form.addEventListener('change', () => this.requestCalculate());

        // Кнопка скидання параметрів
        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', () => {
                requestAnimationFrame(() => {
                    if (this.guestInput) this.guestInput.value = 2;
                    if (this.guestRange) this.guestRange.value = 2;
                    if (this.setTypeSelect) this.setTypeSelect.selectedIndex = 0;
                    
                    // Скидання чекбоксів
                    Object.values(this.options).forEach(chk => {
                        if (chk) chk.checked = false;
                    });

                    // Скидання радіокнопок вина на варіант за замовчуванням
                    const defaultWine = this.form.querySelector('input[name="wine_option"][value="none"]');
                    if (defaultWine) defaultWine.checked = true;

                    this.requestCalculate();
                });
            });
        }
    }

    /**
     * 4. BATCHING ЧЕРЕЗ requestAnimationFrame (ОПТИМІЗАЦІЯ MAIN THREAD & 60 FPS)
     */
    requestCalculate() {
        if (this.rafId) cancelAnimationFrame(this.rafId);
        this.rafId = requestAnimationFrame(() => this.calculate());
    }

    /**
     * ГОЛОВНИЙ МЕТОД ОБЧИСЛЕННЯ
     */
    calculate() {
        if (!this.guestInput) return;

        const rawGuests = this.guestInput.value.trim();
        const guests = parseInt(rawGuests, 10);

        // 5. ВАЛІДАЦІЯ ВВЕДЕННЯ
        if (rawGuests === "" || isNaN(guests) || guests < 1 || guests > 12) {
            const errorMsg = (rawGuests === "" || isNaN(guests))
                ? "Вкажіть число гостей."
                : (guests < 1 ? "Мінімальна кількість — 1 особа." : "Для замовлень понад 12 осіб скористайтеся формою банкету.");
            this.updateError(errorMsg);
            return;
        }

        // Очищення помилки
        this.updateError(null);

        // Розрахунок ваги та вартості сирної основи
        const weight = guests * CraftoriaCalculator.GRAMS_PER_PERSON;
        const setVal = this.setTypeSelect ? this.setTypeSelect.value : 'classic';
        const cheesePrice = CraftoriaCalculator.CHEESE_PRICES[setVal] || 250;
        const cheeseTotal = cheesePrice * guests;

        // Розрахунок вина
        const selectedWine = this.form.querySelector('input[name="wine_option"]:checked');
        const wineTotal = CraftoriaCalculator.WINE_PRICES[selectedWine ? selectedWine.value : 'none'] || 0;

        // Розрахунок додатків
        let extrasTotal = 0;
        if (this.options.honey?.checked) extrasTotal += CraftoriaCalculator.EXTRA_PRICES.honey;
        if (this.options.nuts?.checked) extrasTotal += CraftoriaCalculator.EXTRA_PRICES.nuts;
        if (this.options.board?.checked) extrasTotal += CraftoriaCalculator.EXTRA_PRICES.board;
        if (this.options.thermo?.checked) extrasTotal += CraftoriaCalculator.EXTRA_PRICES.thermo;

        // Підсумкова сума без знижки
        const subtotal = cheeseTotal + wineTotal + extrasTotal;

        // Розрахунок градації знижок
        let discountRate = 0;
        if (guests >= 8) discountRate = 0.10;
        else if (guests >= 4) discountRate = 0.05;

        const discountAmount = Math.round(subtotal * discountRate);
        const totalPrice = subtotal - discountAmount;

        // 6. БЕЗПЕЧНЕ ОНОВЛЕННЯ DOM ТІЛЬКИ ПРИ ЗМІНІ ЗНАЧЕНЬ (STATE DIFFING + XSS SAFE)
        if (this.state.guests !== guests) {
            this.state.guests = guests;
            if (this.guestDisplay) this.guestDisplay.textContent = guests;
        }

        if (this.state.totalWeight !== weight) {
            this.state.totalWeight = weight;
            if (this.totalWeightEl) this.totalWeightEl.textContent = weight;
        }

        if (this.state.subtotal !== subtotal) {
            this.state.subtotal = subtotal;
            if (this.subtotalPriceEl) this.subtotalPriceEl.textContent = subtotal;
        }

        if (this.state.discountAmount !== discountAmount) {
            this.state.discountAmount = discountAmount;
            if (discountRate > 0 && this.discountBadgeEl) {
                if (this.discountAmountEl) {
                    this.discountAmountEl.textContent = `-${discountAmount} грн (${discountRate * 100}%)`;
                }
                this.discountBadgeEl.classList.remove('hidden');
                this.discountBadgeEl.classList.add('flex');
            } else if (this.discountBadgeEl) {
                this.discountBadgeEl.classList.add('hidden');
                this.discountBadgeEl.classList.remove('flex');
            }
        }

        if (this.state.totalPrice !== totalPrice) {
            this.state.totalPrice = totalPrice;
            // Оновлюємо всі поля ціни (десктопне та мобільне)
            this.totalPriceEls.forEach(el => {
                el.textContent = totalPrice;
            });
        }
    }

    /**
     * 7. УПРАВЛІННЯ СТАНАМИ ПОМИЛОК ТА ARIA-СПОБІЩЕННЯМИ
     */
    updateError(msg) {
        if (this.state.error === msg) return;
        this.state.error = msg;

        if (msg) {
            if (this.errorText) this.errorText.textContent = msg;
            if (this.errorBlock) this.errorBlock.classList.remove('hidden');
            
            if (this.guestInput) {
                this.guestInput.classList.remove('border-stone-300', 'focus:ring-amber-500');
                this.guestInput.classList.add('border-red-500', 'bg-red-50', 'text-red-900', 'focus:ring-red-500');
            }
            
            this.totalPriceEls.forEach(el => { el.textContent = "0"; });
            this.orderBtns.forEach(btn => { btn.disabled = true; });
        } else {
            if (this.errorBlock) this.errorBlock.classList.add('hidden');
            
            if (this.guestInput) {
                this.guestInput.classList.remove('border-red-500', 'bg-red-50', 'text-red-900', 'focus:ring-red-500');
                this.guestInput.classList.add('border-stone-300', 'focus:ring-amber-500', 'bg-stone-50');
            }
            
            this.orderBtns.forEach(btn => { btn.disabled = false; });
        }
    }
}

