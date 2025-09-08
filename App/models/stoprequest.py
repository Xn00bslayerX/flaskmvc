from App.database import db
from datetime import datetime

class StopRequest(db.Model):
    __tablename__ = 'stop_request'
    id = db.Column(db.Integer, primary_key=True)
    street_id = db.Column(db.Integer, db.ForeignKey('street.id'))
    street = db.relationship('Street', back_populates='stop_requests')
    requestee_id = db.Column(db.Integer, db.ForeignKey('resident.id'))
    requestee = db.relationship('Resident', back_populates='stop_requests')
    drives = db.relationship('Drive', secondary='drive_stop_association', back_populates='stops')
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

    def __repr__(self):
        return f"<StopRequest id={self.id} street_id={self.street_id} requestee_id={self.requestee_id}>"