from App.database import db
from datetime import datetime

drive_stop_association = db.Table(
    'drive_stop_association',
    db.Column('drive_id', db.Integer, db.ForeignKey('drive.id'), primary_key=True),
    db.Column('stoprequest_id', db.Integer, db.ForeignKey('stop_request.id'), primary_key=True)
)

class Driver(db.Model):
    __tablename__ = 'driver'
    id = db.Column(db.Integer, primary_key=True)
    status = db.Column(db.String(50), nullable=True)
    schedule = db.relationship('Drive', back_populates='driver', cascade='all, delete-orphan')

    def add_drive(self, stoprequests, when=None):
        from App.models.stoprequest import StopRequest
        when = when or datetime.utcnow()
        drive = Drive(datetime=when, driver=self)
        for sr in stoprequests or []:
            if isinstance(sr, StopRequest):
                drive.stops.append(sr)
            else:
                sr_obj = db.session.get(StopRequest, int(sr))
                if sr_obj:
                    drive.stops.append(sr_obj)
        db.session.add(drive)
        db.session.commit()
        return drive

    def __repr__(self):
        return f"<Driver id={self.id} status={self.status}>"

class Drive(db.Model):
    __tablename__ = 'drive'
    id = db.Column(db.Integer, primary_key=True)
    datetime = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    driver_id = db.Column(db.Integer, db.ForeignKey('driver.id'))
    driver = db.relationship('Driver', back_populates='schedule')
    stops = db.relationship('StopRequest', secondary=drive_stop_association, back_populates='drives')

    def __repr__(self):
        return f"<Drive id={self.id} datetime={self.datetime} driver_id={self.driver_id}>"
