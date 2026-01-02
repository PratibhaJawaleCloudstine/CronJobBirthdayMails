namespace birthday;

entity Employees {
  key ID          : UUID;
  employeeId      : String(20);
  name            : String(100);
  designation     : String(100);
  birthDate       : Date;
  email           : String(255);
  lastWishedOn    : Date;
  createdAt       : Timestamp;
}
