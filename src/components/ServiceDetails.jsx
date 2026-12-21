const programme = [
  {
    date: 'Friday · 1 January 2027',
    time: 'Wake keep',
    title: 'A gathering at home',
    detail: 'Ndi Agwu Uwa Compound, Amangwu, Amogudu, Abiriba.',
  },
  {
    date: 'Saturday · 2 January 2027',
    time: '10:00 am',
    title: 'Body leaves Cynco Mortuary',
    detail: 'Abiriba, for her husband’s compound.',
  },
  {
    date: 'Saturday · 2 January 2027',
    time: '12:00 pm',
    title: 'Funeral service',
    detail: 'Presbyterian Church of Nigeria at Ndi Agwu Uwa Compound, Amangwu, Amogudu, Abiriba.',
  },
  {
    date: 'Saturday · 2 January 2027',
    time: '1:30 pm',
    title: 'Interment',
    detail: 'Interment follows immediately.',
  },
];

export function ServiceDetails() {
  return (
    <section className="programme-section" id="service" data-reveal>
      <div className="section-index">
        <span>02</span> Gathering details
      </div>
      <div className="programme-section__heading">
        <div>
          <p className="overline">
            <span /> Funeral programme
          </p>
          <h2>
            When we gather
            <br />
            <em>to remember.</em>
          </h2>
        </div>
        <p className="programme-section__note">
          The family welcomes everyone who wishes to honour her life and be together in remembrance.
        </p>
      </div>
      <ol className="programme-list">
        {programme.map((item, index) => (
          <li className="programme-item" key={`${item.time}-${index}`}>
            <span className="programme-item__number">0{index + 1}</span>
            <div className="programme-item__date">
              {item.date}
              <br />
              <strong>{item.time}</strong>
            </div>
            <div className="programme-item__detail">
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
