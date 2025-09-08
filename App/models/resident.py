from App.database import db
from App.models.stoprequest import StopRequest
from App.models.street import Street

class Resident(db.Model):
    __tablename__ = 'resident'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=True)
    stop_requests = db.relationship('StopRequest', back_populates='requestee', cascade='all, delete-orphan')

    def view_inbox(self, street=None):
        if street is None:
            return list(self.stop_requests)
        if isinstance(street, Street):
            return [sr for sr in self.stop_requests if sr.street_id == street.id]
        else:
            return [sr for sr in self.stop_requests if sr.street and sr.street.name == str(street)]

    def create_stop_request(self, street):
        if isinstance(street, Street):
            street_obj = street
        else:
            street_obj = db.session.scalar(db.select(Street).filter_by(name=str(street)))
            if not street_obj:
                street_obj = Street(name=str(street))
                db.session.add(street_obj)
                db.session.flush()
        sr = StopRequest(street=street_obj, requestee=self)
        db.session.add(sr)
        db.session.commit()
        return sr

    def view_driver_status(self, driver):
        from App.models.driver import Driver
        if isinstance(driver, Driver):
            d = driver
        else:
            d = db.session.get(Driver, int(driver))
        return d.status if d else None

    def __repr__(self):
        return f"<Resident id={self.id} name={self.name}>"