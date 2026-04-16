export const formatAdmissionNumber = (year: number, sequence: number) =>
  `PU${year}-${String(sequence).padStart(4, '0')}`;
