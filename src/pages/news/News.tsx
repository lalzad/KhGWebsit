import { newsData } from '../../data/newsData';

export default function News() {
  return (
    <div style={{padding:'40px'}}>
      <h1>اخبار</h1>

      {newsData.map(news => (
        <div key={news.id}>
          <h2>{news.title}</h2>
          <p>{news.summary}</p>
          <small>{news.publishDate}</small>
        </div>
      ))}
    </div>
  );
}
