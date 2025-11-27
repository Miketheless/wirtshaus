export type TableDTO = {
  id: string;
  name: string;
  area: string;
  capacity: number;
};

export type ReservationDTO = {
  id: string;
  tableId: string;
  tableName: string;
  tableArea: string;
  personCount: number;
  startTime: string;
  endTime: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
};
