
export function useFormInputHandlers(
  setDate: (date: string) => void,
  setStartTime: (time: string) => void,
  setEndTime: (time: string) => void,
  setJustification: (justification: string) => void
) {
  // Handle changing date
  const handleDateChange = (newDate: string) => {
    setDate(newDate);
  };
  
  // Handle changing start or end time
  const handleTimeChange = (type: 'startTime' | 'endTime', value: string) => {
    if (type === 'startTime') {
      setStartTime(value);
    } else {
      setEndTime(value);
    }
  };
  
  // Handle justification text change
  const handleJustificationChange = (text: string) => {
    setJustification(text);
  };
  
  return {
    handleDateChange,
    handleTimeChange,
    handleJustificationChange
  };
}
