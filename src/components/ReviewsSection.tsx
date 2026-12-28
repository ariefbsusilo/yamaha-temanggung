import { Star } from 'lucide-react';
import type { Review } from '../types';

interface ReviewsSectionProps {
  reviews: Review[];
}

export default function ReviewsSection({ reviews }: ReviewsSectionProps) {
  return (
    <section id="ulasan" className="section section-white section-compact">
      <div className="container">
        <div className="section-head section-head-compact">
          <div>
            <span className="eyebrow">Cerita Pelanggan</span>
            <h2 className="section-title">Dipercaya Pengendara Temanggung Raya</h2>
          </div>
          <p className="section-subtitle">
            Testimoni pelanggan dari berbagai kecamatan yang membeli unit dan melakukan
            servis di jaringan Sudirman Motor.
          </p>
        </div>

        <div className="reviews-grid">
          {reviews.map((rev) => (
            <article key={rev.id} className="review-card">
              <div className="review-stars" aria-label={`Rating ${rev.rating} dari 5`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={15}
                    fill={i < rev.rating ? 'currentColor' : 'none'}
                    strokeWidth={1.8}
                  />
                ))}
              </div>
              <p className="review-comment">“{rev.comment}”</p>
              <div className="review-meta">
                <div className="review-author">{rev.authorName}</div>
                <div className="review-sub">
                  {rev.district} · {rev.motorcycleModel}
                </div>
                <div className="review-sub" style={{ marginTop: 1 }}>
                  {rev.dateLabel}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
