from App.database import db

class Street(db.Model):
    __tablename__ = 'street'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False, unique=True)
    type = db.Column(db.String(50), nullable=True)
    stop_requests = db.relationship('StopRequest', back_populates='street', cascade='all, delete-orphan')

    def method(self, t):
        self.type = t
        db.session.add(self)
        db.session.commit()
        return self.type

    def __repr__(self):
        return f"<Street id={self.id} name={self.name} type={self.type}>"