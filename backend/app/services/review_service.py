"""CRUD operations for analyst review decisions (SQLite via SQLAlchemy)."""
from __future__ import annotations

from datetime import datetime

from sqlalchemy.orm import Session

from app.db.models import ReviewRecord


def get_review(db: Session, transaction_id: int) -> ReviewRecord | None:
    return db.query(ReviewRecord).filter(ReviewRecord.transaction_id == transaction_id).first()


def upsert_review(db: Session, transaction_id: int, status: str, comment: str | None) -> ReviewRecord:
    record = get_review(db, transaction_id)
    if record is None:
        record = ReviewRecord(
            transaction_id=transaction_id,
            status=status,
            comment=comment,
            updated_at=datetime.utcnow(),
        )
        db.add(record)
    else:
        record.status = status
        record.comment = comment
        record.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(record)
    return record


def get_all_reviews(db: Session) -> dict[int, str]:
    """Return {transaction_id: status} for all reviewed alerts."""
    rows = db.query(ReviewRecord).all()
    return {r.transaction_id: r.status for r in rows}
