export function useFormInputHandlers(
  setDate: (date: string) => void,
  setStartTime: (time: string) => void,
  setEndTime: (time: string) => void,
  setJustification: (justification: string) => void,
  setCustomReasonData: (data: { main_title: string; reason_text: string } | null) => void,
  setIsCustomReason: (isCustom: boolean) => void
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

  // Handle custom reason data change
  const handleCustomReasonData = (data: { main_title: string; reason_text: string }) => {
    setCustomReasonData(data);
  };

  // Handle reason mode change (dropdown vs custom)
  const handleReasonModeChange = (mode: 'dropdown' | 'custom') => {
    setIsCustomReason(mode === 'custom');
    if (mode === 'dropdown') {
      setCustomReasonData(null);
    }
  };
  
  return {
    handleDateChange,
    handleTimeChange,
    handleJustificationChange,
    handleCustomReasonData,
    handleReasonModeChange
  };
}
