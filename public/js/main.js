document.addEventListener('DOMContentLoaded', () => {
    // Header scroll effect
    const header = document.querySelector('header');
    if (header) {
        const handleScroll = () => {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        };
        window.addEventListener('scroll', handleScroll);
        handleScroll();
    }

    // Fade-in effect for sections
    const fadeInSections = document.querySelectorAll('.fade-in-section');
    if (fadeInSections.length > 0) {
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -100px 0px' });
        fadeInSections.forEach(section => observer.observe(section));
    }

    // --- START: ASIDE CALENDAR LOGIC (REBUILT) ---
    const calendarWrapper = document.getElementById('calendar-wrapper');
    if (calendarWrapper) {
        const detailsContainer = document.getElementById('calendar-details');

        const updateCalendar = (year, month) => {
            const calendarContainer = calendarWrapper.querySelector('#martian-calendar-container');
            if (!calendarContainer) return;
            calendarContainer.style.opacity = '0.5';
            fetch(`api_get_calendar.php?year=${year}&month=${month}`)
                .then(response => response.text())
                .then(html => { 
                    const parent = calendarContainer.parentNode;
                    parent.innerHTML = html; // Replace the container entirely
                })
                .catch(error => { 
                    console.error('Error updating calendar:', error);
                    if(calendarContainer) calendarContainer.style.opacity = '1';
                });
        };

        calendarWrapper.addEventListener('click', (e) => {
            const solElement = e.target.closest('[data-sol]');
            const navButton = e.target.closest('button[data-year]');

            if (solElement && detailsContainer) {
                calendarWrapper.querySelectorAll('[data-sol]').forEach(el => el.classList.remove('ring-2', 'ring-brand-light'));
                solElement.classList.add('ring-2', 'ring-brand-light');

                const { year, month, sol } = solElement.dataset;
                detailsContainer.innerHTML = `<div class="p-4 bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl text-center"><p class="text-white/70">Cargando...</p></div>`;

                fetch(`api_calendar.php?year=${year}&month=${month}&sol=${sol}`)
                    .then(response => response.json())
                    .then(data => {
                        if (data.error) {
                            detailsContainer.innerHTML = `<p class="text-red-400">${data.error}</p>`;
                            return;
                        }

                        let coincidenceHTML = '';
                        if (data.coincidenceTime) {
                            coincidenceHTML = `
                                <div class="pt-2 border-t border-green-500/30">
                                    <p class="text-md font-bold text-green-400">¡Día de Coincidencia!</p>
                                    <p class="text-sm text-white/80">La hora coincide a las:</p>
                                    <p class="text-xl font-mono text-green-300">${data.coincidenceTime}</p>
                                </div>
                            `;
                        }

                        detailsContainer.innerHTML = `
                            <div class="p-4 bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl text-center space-y-2">
                                <div>
                                    <p class="text-lg font-bold">Sol ${data.martianDate.sol} de ${data.martianDate.month}</p>
                                    <p class="text-md text-white/70">Año ${data.martianDate.year}</p>
                                    <p class="text-sm text-white/70 mt-1">(${data.earthDateRange})</p>
                                </div>
                                ${coincidenceHTML}
                            </div>
                        `;
                    })
                    .catch(error => {
                        console.error('Error fetching calendar data:', error);
                        detailsContainer.innerHTML = `<p class="text-red-400">No se pudo cargar la información.</p>`;
                    });
            }

            if (navButton) {
                const { year, month } = navButton.dataset;
                if (year && month) {
                    updateCalendar(year, month);
                }
            }
        });
    }
    // --- END: ASIDE CALENDAR LOGIC ---

    // --- START: FULL PAGE CALENDAR LOGIC ---
    const pageCalendarWrapper = document.getElementById('calendar-page-wrapper');
    if (pageCalendarWrapper) {
        const detailsContainer = document.getElementById('calendar-details');

        const updatePageCalendar = (year, month) => {
            const calendarContainer = pageCalendarWrapper.querySelector('#page-calendar-container');
            if (!calendarContainer) return;
            calendarContainer.style.opacity = '0.5';
            fetch(`api_get_page_calendar.php?year=${year}&month=${month}`)
                .then(response => response.text())
                .then(html => {
                    calendarContainer.outerHTML = html;
                    const url = new URL(window.location);
                    url.searchParams.set('year', year);
                    url.searchParams.set('month', month);
                    window.history.pushState({year, month}, '', url);
                })
                .catch(error => { 
                    console.error('Error updating page calendar:', error);
                    if(calendarContainer) calendarContainer.style.opacity = '1';
                });
        };

        pageCalendarWrapper.addEventListener('click', (e) => {
            const solElement = e.target.closest('[data-sol]');
            const navButton = e.target.closest('button[data-year]');

            if (solElement && detailsContainer) {
                pageCalendarWrapper.querySelectorAll('[data-sol]').forEach(el => el.classList.remove('ring-2', 'ring-brand-light'));
                solElement.classList.add('ring-2', 'ring-brand-light');

                const { year, month, sol } = solElement.dataset;
                detailsContainer.innerHTML = `<div class="p-6 bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl text-center"><p class="text-white/70">Cargando...</p></div>`;

                fetch(`api_get_sol_details.php?year=${year}&month=${month}&sol=${sol}`)
                    .then(response => response.json())
                    .then(data => {
                        if (data.error) {
                            detailsContainer.innerHTML = `<p class="text-red-400">${data.error}</p>`;
                            return;
                        }

                        let eventsHTML = '';
                        if (data.events && data.events.length > 0) {
                            const lang = new URLSearchParams(window.location.search).get('lang') || 'es';
                            const eventsList = data.events.map(event => {
                                const title = lang === 'es' ? event.titulo : event.titulo_en;
                                const description = lang === 'es' ? event.descripcion : event.descripcion_en;
                                let relatedLink = '';
                                if (event.mission_id) {
                                    const missionName = lang === 'es' ? event.mission_name_es : event.mission_name_en;
                                    relatedLink = `<a href="mission_detail.php?id=${event.mission_id}&lang=${lang}" class="mt-2 inline-block text-xs font-medium text-secondary hover:underline">Ver misión: ${missionName} &rarr;</a>`;
                                }
                                if (event.news_id) {
                                    const newsTitle = lang === 'es' ? event.news_title_es : event.news_title_en;
                                    relatedLink = `<a href="news_detail.php?id=${event.news_id}&lang=${lang}" class="mt-2 inline-block text-xs font-medium text-secondary hover:underline">Ver noticia: ${newsTitle} &rarr;</a>`;
                                }

                                return `
                                    <li class="py-3 border-b border-white/10 last:border-b-0">
                                        <p class="font-bold text-brand-light">${title}</p>
                                        <p class="text-sm text-white/80 mt-1">${description || ''}</p>
                                        ${relatedLink}
                                    </li>
                                `;
                            }).join('');

                            eventsHTML = `
                                <div class="pt-4 border-t border-brand/30">
                                    <h4 class="text-lg font-bold text-white mb-2">Eventos del Día</h4>
                                    <ul class="space-y-1 list-none">${eventsList}</ul>
                                </div>
                            `;
                        }

                        let coincidenceHTML = '';
                        if (data.coincidenceTime) {
                            coincidenceHTML = `
                                <div class="pt-4 border-t border-green-500/30">
                                    <p class="text-md font-bold text-green-400">¡Día de Coincidencia!</p>
                                    <p class="text-sm text-white/80">La hora coincide a las:</p>
                                    <p class="text-xl font-mono text-green-300">${data.coincidenceTime}</p>
                                </div>
                            `;
                        }

                        detailsContainer.innerHTML = `
                            <div class="p-6 bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl text-left space-y-4">
                                <div>
                                    <p class="text-xl font-bold">Sol ${data.martianDate.sol} de ${data.martianDate.monthName}</p>
                                    <p class="text-lg text-white/70">Año ${data.martianDate.year}</p>
                                    <p class="text-sm text-white/60 mt-1">Corresponde a (UTC): ${data.earthDate}</p>
                                </div>
                                ${eventsHTML || '<p class="text-center text-white/70">No hay eventos programados para este día.</p>'}
                                ${coincidenceHTML}
                            </div>
                        `;
                    })
                    .catch(error => {
                        console.error('Error fetching sol details:', error);
                        detailsContainer.innerHTML = `<p class="text-red-400">No se pudo cargar la información.</p>`;
                    });
            }

            if (navButton) {
                const { year, month } = navButton.dataset;
                if (year && month) {
                    updatePageCalendar(year, month);
                }
            }
        });

        window.addEventListener('popstate', (e) => {
            const urlParams = new URLSearchParams(window.location.search);
            const year = urlParams.get('year');
            const month = urlParams.get('month');
            if (year && month) {
                updatePageCalendar(year, month);
            }
        });
    }
    // --- END: FULL PAGE CALENDAR LOGIC ---

    // Horizontal Timeline Interactivity
    const timelineWrapper = document.getElementById('timeline-component-wrapper');
    if (timelineWrapper) {
        const eventNodes = timelineWrapper.querySelectorAll('.timeline-event-node');
        const detailContainer = timelineWrapper.querySelector('#timeline-detail-container');
        const templatesContainer = timelineWrapper.querySelector('#timeline-event-templates');
        const timelineContainer = timelineWrapper.querySelector('#timeline-container');

        const setActiveEvent = (node) => {
            eventNodes.forEach(n => n.classList.remove('active'));
            if (node) {
                node.classList.add('active');
                const eventId = node.dataset.eventId;
                const template = templatesContainer.querySelector(`#event-detail-${eventId}`);
                if (template) {
                    detailContainer.innerHTML = template.innerHTML;
                    const closeButton = detailContainer.querySelector('.timeline-close-button');
                    if (closeButton) {
                        closeButton.addEventListener('click', () => setActiveEvent(null));
                    }
                }
                if (timelineContainer) {
                    node.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                }
            } else {
                detailContainer.innerHTML = '';
            }
        };

        eventNodes.forEach(node => {
            node.addEventListener('click', () => setActiveEvent(node));
        });
    }
});