document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const configSection = document.getElementById('configSection');
    const countdownSection = document.getElementById('countdownSection');
    const matchDateInput = document.getElementById('matchDate');
    const btnSetAlarm = document.getElementById('btnSetAlarm');
    const btnCalendar = document.getElementById('btnCalendar');
    const btnReset = document.getElementById('btnReset');
    
    // Time Elements
    const elDays = document.getElementById('days');
    const elHours = document.getElementById('hours');
    const elMinutes = document.getElementById('minutes');
    const elSeconds = document.getElementById('seconds');

    let countdownInterval;
    let targetDate;

    // Check if there's a saved date
    const savedDate = localStorage.getItem('bocaMatchDate');
    
    if (savedDate) {
        targetDate = new Date(savedDate);
        // Only show countdown if date is in the future
        if (targetDate > new Date()) {
            startCountdown(targetDate);
        } else {
            // Clear if past
            localStorage.removeItem('bocaMatchDate');
        }
    }

    // Set minimal date to today
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    matchDateInput.min = now.toISOString().slice(0, 16);

    btnSetAlarm.addEventListener('click', () => {
        if (!matchDateInput.value) {
            alert('Por favor, selecciona la fecha del partido.');
            return;
        }

        targetDate = new Date(matchDateInput.value);
        
        if (targetDate <= new Date()) {
            alert('La fecha debe ser en el futuro.');
            return;
        }

        localStorage.setItem('bocaMatchDate', targetDate.toISOString());
        startCountdown(targetDate);
    });

    btnReset.addEventListener('click', () => {
        clearInterval(countdownInterval);
        localStorage.removeItem('bocaMatchDate');
        countdownSection.classList.add('hidden');
        configSection.classList.remove('hidden');
        matchDateInput.value = '';
    });

    btnCalendar.addEventListener('click', () => {
        if (!targetDate) return;
        generateCalendarEvent(targetDate);
    });

    function startCountdown(date) {
        // Hide config, show countdown
        configSection.classList.add('hidden');
        countdownSection.classList.remove('hidden');

        // Clear any existing interval
        if (countdownInterval) clearInterval(countdownInterval);

        // Update immediately
        updateTime(date);

        // Set interval to update every second
        countdownInterval = setInterval(() => {
            updateTime(date);
        }, 1000);
    }

    function updateTime(date) {
        const currentTime = new Date();
        const difference = date - currentTime;

        if (difference <= 0) {
            clearInterval(countdownInterval);
            elDays.textContent = '00';
            elHours.textContent = '00';
            elMinutes.textContent = '00';
            elSeconds.textContent = '00';
            localStorage.removeItem('bocaMatchDate');
            alert('¡ES HOY! ¡VAMOS BOCA!');
            return;
        }

        // Time calculations
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        // Update DOM with leading zeros
        elDays.textContent = days.toString().padStart(2, '0');
        elHours.textContent = hours.toString().padStart(2, '0');
        elMinutes.textContent = minutes.toString().padStart(2, '0');
        elSeconds.textContent = seconds.toString().padStart(2, '0');
    }

    function generateCalendarEvent(date) {
        // Format dates for ICS
        const pad = (n) => (n < 10 ? '0' + n : n);
        const formatICSDate = (d) => {
            return d.getUTCFullYear() +
                   pad(d.getUTCMonth() + 1) +
                   pad(d.getUTCDate()) + 'T' +
                   pad(d.getUTCHours()) +
                   pad(d.getUTCMinutes()) +
                   pad(d.getUTCSeconds()) + 'Z';
        };

        const startDate = formatICSDate(date);
        
        // Event ends 2 hours after start
        const endDateObj = new Date(date.getTime() + 2 * 60 * 60 * 1000);
        const endDate = formatICSDate(endDateObj);

        // Note: Creating an event with a daily alarm/reminder leading up to the date
        const icsContent = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Alarma Xeneize//ES',
            'BEGIN:VEVENT',
            'UID:' + new Date().getTime() + '@alarmaxeneize.com',
            'DTSTAMP:' + formatICSDate(new Date()),
            'DTSTART:' + startDate,
            'DTEND:' + endDate,
            'SUMMARY:⚽ Partido de Boca Juniors',
            'DESCRIPTION:¡Hoy juega Boca! Preparate para el partido.',
            'BEGIN:VALARM',
            'TRIGGER:-PT24H',
            'ACTION:DISPLAY',
            'DESCRIPTION:¡Falta 1 día para el partido de Boca!',
            'END:VALARM',
            'BEGIN:VALARM',
            'TRIGGER:-P2D',
            'ACTION:DISPLAY',
            'DESCRIPTION:¡Faltan 2 días para el partido de Boca!',
            'END:VALARM',
            'BEGIN:VALARM',
            'TRIGGER:-P3D',
            'ACTION:DISPLAY',
            'DESCRIPTION:¡Faltan 3 días para el partido de Boca!',
            'END:VALARM',
            'END:VEVENT',
            'END:VCALENDAR'
        ].join('\r\n');

        const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.setAttribute('download', 'partido_boca.ics');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
});
