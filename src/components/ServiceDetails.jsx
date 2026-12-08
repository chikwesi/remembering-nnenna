const service = {
  title: 'Funeral activities',
  dates: [
    {
      date: 'Friday, 1 January 2027',
      title: 'Wake keep',
      detail: 'Ndi Agwu Uwa Compound, Amangwu, Amogudu, Abiriba.',
    },
    {
      date: 'Saturday, 2 January 2027',
      title: 'Funeral service & interment',
      detail:
        '10:00 am — Body leaves Cynco Mortuary Abiriba. 12:00 pm — Funeral service by the Presbyterian Church of Nigeria. 1:30 pm — Interment follows immediately.',
    },
  ],
};

const memorialShareText = encodeURIComponent(
  "Please visit Nnenna's memorial page, read the tributes, and leave a candle or memory in her honour:",
);

export function ServiceDetails() {
  function addToCalendar() {
    const start = '20270101T180000';
    const end = '20270102T150000';
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `DTSTART:${start}`,
      `DTEND:${end}`,
      'SUMMARY:Funeral activities for Mrs Nnenna Ugwuji Akani Uwa',
      'LOCATION:Abiriba, Abia State, Nigeria',
      'DESCRIPTION:Wake keep on Friday 1 January 2027. Funeral service and interment on Saturday 2 January 2027.',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'nnenna-funeral-activities.ics';
    link.click();
    URL.revokeObjectURL(url);
  }

  async function shareDetails() {
    const shareData = {
      title: 'Funeral activities for Mrs Nnenna Ugwuji Akani Uwa',
      text: 'Funeral activities and service details for Mrs Nnenna Ugwuji Akani Uwa.',
      url: window.location.href.split('#')[0] + '#service',
    };
    if (navigator.share) await navigator.share(shareData);
    else await navigator.clipboard?.writeText(`${shareData.text} ${shareData.url}`);
  }

  return (
    <section className="service-section section-wrap" id="service" aria-labelledby="service-title">
      <div className="chapter-label">
        <span>02</span>
        <span>Gathering details</span>
      </div>
      <div className="service-heading">
        <div>
          <p className="eyebrow">Please join the family</p>
          <h2 id="service-title">{service.title}</h2>
        </div>
        <p>May the people who loved her find one another in the days ahead.</p>
      </div>
      <div className="service-grid">
        {service.dates.map((item) => (
          <article className="service-card" key={item.date}>
            <p className="service-date">{item.date}</p>
            <h3>{item.title}</h3>
            <p>{item.detail}</p>
          </article>
        ))}
      </div>
      <div className="service-actions">
        <button className="gold-button" type="button" onClick={addToCalendar}>
          Add to calendar
        </button>
        <button className="text-button" type="button" onClick={shareDetails}>
          Share details
        </button>
        <a
          className="text-button"
          href={`https://wa.me/?text=${memorialShareText}%20${encodeURIComponent(window.location.origin)}`}
          target="_blank"
          rel="noreferrer"
        >
          Share memorial on WhatsApp
        </a>
      </div>
    </section>
  );
}
