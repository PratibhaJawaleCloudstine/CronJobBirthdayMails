using birthday from '../db/schema';

service EmployeeService {
  entity Employees as projection on birthday.Employees;
}
