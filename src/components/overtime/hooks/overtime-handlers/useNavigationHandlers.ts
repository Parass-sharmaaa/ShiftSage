import { useNavigate } from "react-router-dom";

export function useNavigationHandlers(onRequestSubmitted?: () => void) {
  const navigate = useNavigate();
  
  // Handle form cancellation
  const handleCancel = () => {
    if (onRequestSubmitted) {
      // If in dialog mode, call the provided callback
      onRequestSubmitted();
    } else {
      // Otherwise navigate back
      navigate(-1);
    }
  };
  
  // Handle navigation after successful form submission
  const handleSuccessNavigation = () => {
    if (onRequestSubmitted) {
      onRequestSubmitted();
    } else {
      navigate('/my-requests');
    }
  };
  
  return {
    handleCancel,
    handleSuccessNavigation
  };
}
