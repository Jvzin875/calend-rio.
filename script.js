document.addEventListener('DOMContentLoaded', () => {
    // Referências dos elementos HTML
    const currentMonthYearEl = document.getElementById('current-month-year');
    const calendarGridEl = document.getElementById('calendar-grid');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    // Estado inicial: Pega o mês e ano atual
    let currentDate = new Date();
    let currentMonth = currentDate.getMonth();
    let currentYear = currentDate.getFullYear();

    // Array de nomes de meses para exibição
    const monthNames = [
        "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
        "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
    ];

    /**
     * 1. Armazenamento de Anotações (usando localStorage do navegador)
     * As anotações são salvas no formato: { 'YYYY-MM-DD': 'Minha anotação aqui' }
     */
    function loadNotes() {
        try {
            const notes = localStorage.getItem('calendarNotes');
            return notes ? JSON.parse(notes) : {};
        } catch (e) {
            console.error("Erro ao carregar anotações:", e);
            return {};
        }
    }

    function saveNotes(notes) {
        try {
            localStorage.setItem('calendarNotes', JSON.stringify(notes));
        } catch (e) {
            console.error("Erro ao salvar anotações:", e);
        }
    }

    let notes = loadNotes();

    /**
     * 2. Função Principal: Renderiza o calendário para o mês e ano atual
     */
    function renderCalendar(month, year) {
        // Limpa o grid
        calendarGridEl.innerHTML = '';

        // Atualiza o título (Ex: "Novembro 2025")
        currentMonthYearEl.textContent = `${monthNames[month]} ${year}`;

        // Obtém o primeiro dia do mês (Ex: 0 = Domingo, 1 = Segunda...)
        const firstDayOfMonth = new Date(year, month, 1).getDay();

        // Obtém o número de dias no mês
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // Variáveis para destacar o dia de hoje
        const today = new Date();
        const isCurrentMonth = today.getMonth() === month && today.getFullYear() === year;

        // --- Adicionar Células Vazias (Dias do mês anterior) ---
        for (let i = 0; i < firstDayOfMonth; i++) {
            const dayEl = document.createElement('div');
            dayEl.classList.add('day', 'day-outside');
            calendarGridEl.appendChild(dayEl);
        }

        // --- Adicionar Dias do Mês Atual ---
        for (let day = 1; day <= daysInMonth; day++) {
            const dayEl = document.createElement('div');
            dayEl.classList.add('day');

            // Cria a chave única para o dia (Ex: "2025-11-29")
            const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            dayEl.dataset.date = dateKey;

            // Adiciona o número do dia
            const numberSpan = document.createElement('span');
            numberSpan.classList.add('day-number');
            numberSpan.textContent = day;
            dayEl.appendChild(numberSpan);

            // Adiciona anotação salva, se houver
            if (notes[dateKey]) {
                const noteEl = document.createElement('div');
                noteEl.classList.add('day-note');
                noteEl.textContent = notes[dateKey];
                dayEl.appendChild(noteEl);
            }

            // Destaca o dia de hoje
            if (isCurrentMonth && day === today.getDate()) {
                dayEl.classList.add('current-day');
            }

            // Adiciona o evento de clique para anotações
            dayEl.addEventListener('click', () => handleDayClick(dayEl, dateKey));

            calendarGridEl.appendChild(dayEl);
        }
    }

    /**
     * 3. Manipulador de Clique do Dia (Anotações)
     */
    function handleDayClick(dayEl, dateKey) {
        const currentNote = notes[dateKey] || '';
        const newNote = prompt(`Anotação para o dia ${dayEl.querySelector('.day-number').textContent}:\n(Deixe em branco para apagar)`, currentNote);

        if (newNote === null) {
            // Cancelou
            return;
        }

        // Remove anotação existente
        let noteEl = dayEl.querySelector('.day-note');
        if (noteEl) {
            dayEl.removeChild(noteEl);
        }

        if (newNote.trim() !== '') {
            // Salva e exibe a nova anotação
            notes[dateKey] = newNote;
            noteEl = document.createElement('div');
            noteEl.classList.add('day-note');
            noteEl.textContent = newNote;
            dayEl.appendChild(noteEl);
        } else {
            // Se for vazia, apaga do armazenamento
            delete notes[dateKey];
        }

        // Salva todas as anotações atualizadas no localStorage
        saveNotes(notes);
    }

    /**
     * 4. Lógica de Navegação
     */
    prevBtn.addEventListener('click', () => {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar(currentMonth, currentYear);
    });

    nextBtn.addEventListener('click', () => {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar(currentMonth, currentYear);
    });

    // Inicia o calendário com o mês atual
    renderCalendar(currentMonth, currentYear);
});