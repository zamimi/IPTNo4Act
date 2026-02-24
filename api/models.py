from django.db import models

class Patients(models.Model):
    name = models.CharField(max_length=100)
    age = models.IntegerField()
    weight = models.CharField(max_length=15)
    height = models.CharField(max_length=15)
    allergies = models.CharField(max_length=50)
    contact = models.CharField(max_length=15)
    email = models.EmailField(max_length=500)

    def __str__(self):
        return self.name

class Doctors(models.Model):
    name = models.CharField(max_length=100)
    field_expertise = models.CharField(max_length=100)
    contact = models.CharField(max_length=15)
    email = models.EmailField(max_length=50)
    office_number = models.IntegerField()

    def __str__(self):
        return self.name

class Appointments(models.Model):
    doctor = models.ForeignKey(Doctors, on_delete=models.CASCADE)
    date_time_start = models.DateTimeField()
    date_time_end = models.DateTimeField()
    status = models.CharField(max_length=50)

class Booking(models.Model):
    date_of_booking = models.DateTimeField(auto_now_add=True)
    Appointment = models.ForeignKey(Appointments, on_delete=models.CASCADE)
    patient = models.ForeignKey(Patients, on_delete=models.CASCADE)