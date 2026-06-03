const PageIntro = ({ eyebrow, title, description, aside }) => (
  <section className="page-intro card">
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <p className="subtle">{description}</p>
    </div>
    {aside ? <div className="page-intro-aside">{aside}</div> : null}
  </section>
);

export default PageIntro;

