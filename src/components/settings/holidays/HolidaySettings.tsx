import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, Pencil, Trash } from "lucide-react";
import { useAuth } from "@/contexts/auth";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner"
import { logger } from '@/utils/logger';;


interface Holiday {
  id: string;
  date: string;
  name: string;
  is_public: boolean;
  created_by: string;
  created_at: string;
}

export function HolidaySettings() {
  const { user } = useAuth();
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentHoliday, setCurrentHoliday] = useState<Partial<Holiday>>({});
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchHolidays = useCallback(async () => {
    if (!user?.companyId) {
      logger.log("DEBUG: No company ID found in user object", user);
      toast.error("No company ID associated with your account");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setFetchError(null);
      const startDate = new Date();
      startDate.setFullYear(startDate.getFullYear() - 1); // 1 year ago
      const endDate = new Date();
      endDate.setFullYear(endDate.getFullYear() + 1); // 1 year into future
      logger.log("DEBUG: Fetching holidays for company:", user.companyId);
      logger.log("DEBUG: Date range:", format(startDate, 'yyyy-MM-dd'), "to", format(endDate, 'yyyy-MM-dd'));
      const { data: rpcData, error: rpcError } = await supabase
        .rpc('get_company_holidays', { 
          company_id_param: user.companyId,
          start_date: format(startDate, 'yyyy-MM-dd'),
          end_date: format(endDate, 'yyyy-MM-dd')
        });
      if (rpcError) {
        logger.error('Error with RPC function:', rpcError);
        setFetchError(`RPC error: ${rpcError.message}`);
        logger.log("DEBUG: RPC failed, trying direct query with date range");
        const { data: directData, error: directError } = await supabase
          .from('holidays')
          .select('*')
          .eq('company_id', user.companyId)
          .gte('date', format(startDate, 'yyyy-MM-dd'))
          .lte('date', format(endDate, 'yyyy-MM-dd'))
          .order('date');
        if (directError) {
          logger.error('Error with direct query:', directError);
          toast.error("Failed to load holidays");
          setFetchError(`Direct query error: ${directError.message}`);
          setLoading(false);
          return;
        }
        logger.log("DEBUG: Fetched holidays via direct query:", directData);
        setHolidays(directData || []);
      } else {
        logger.log("DEBUG: Fetched holidays via RPC:", rpcData);
        setHolidays(rpcData || []);
      }
      if (rpcData && rpcData.length > 0) {
        logger.log("DEBUG: First holiday date:", rpcData[0].date, "Last holiday date:", rpcData[rpcData.length-1].date);
      } else {
        logger.log("DEBUG: No holidays were returned from the database");
      }
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error('Exception in fetchHolidays:', errorMessage);
      toast.error("An unexpected error occurred");
      setFetchError(`Exception: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  }, [user, setLoading, setFetchError, setHolidays]);

  // Add useEffect to fetch holidays when component mounts
  useEffect(() => {
    logger.log('HolidaySettings component mounted, fetching holidays...');
    fetchHolidays();
  }, [user?.companyId, fetchHolidays]); // Re-fetch when company ID changes or fetchHolidays changes

  const handleAddHoliday = () => {
    setCurrentHoliday({});
    setSelectedDate(undefined);
    setIsEditing(false);
    setIsDialogOpen(true);
  };

  const handleEditHoliday = (holiday: Holiday) => {
    setCurrentHoliday(holiday);
    setSelectedDate(new Date(holiday.date));
    setIsEditing(true);
    setIsDialogOpen(true);
  };

  const handleDeleteHoliday = async (id: string) => {
    if (!user?.companyId) return;

    try {
      const { error } = await supabase
        .from('holidays')
        .delete()
        .eq('id', id)
        .eq('company_id', user.companyId);

      if (error) {
        logger.error('Error deleting holiday:', error);
        toast.error("Failed to delete holiday");
      } else {
        toast.success("Holiday deleted successfully");
        fetchHolidays();
      }
    } catch (error) {
      logger.error('Error in deleteHoliday:', error);
      toast.error("An unexpected error occurred");
    }
  };

  const handleSaveHoliday = async () => {
    if (!user?.companyId || !selectedDate || !currentHoliday.name) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      const holidayData = {
        name: currentHoliday.name,
        date: format(selectedDate, 'yyyy-MM-dd'),
        company_id: user.companyId,
        is_public: true,
        created_by: user.id
      };

      logger.log("DEBUG: Saving holiday data:", holidayData);

      let response;
      if (isEditing && currentHoliday.id) {
        response = await supabase
          .from('holidays')
          .update(holidayData)
          .eq('id', currentHoliday.id)
          .select();
      } else {
        response = await supabase
          .from('holidays')
          .insert(holidayData)
          .select();
      }

      if (response.error) {
        logger.error('Error saving holiday:', response.error);
        toast.error("Failed to save holiday");
      } else {
        toast.success(isEditing ? "Holiday updated successfully" : "Holiday added successfully");
        setIsDialogOpen(false);
        fetchHolidays();
      }
    } catch (error) {
      logger.error('Error in saveHoliday:', error);
      toast.error("An unexpected error occurred");
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Company Holidays</CardTitle>
          <CardDescription>Loading company holidays...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Company Holidays</CardTitle>
            <CardDescription>Manage holidays for your company</CardDescription>
          </div>
          <Button onClick={handleAddHoliday}>Add Holiday</Button>
        </CardHeader>
        <CardContent>
          {fetchError && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md text-red-800 text-sm">
              <strong>Error fetching holidays:</strong> {fetchError}
            </div>
          )}
          
          {holidays.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No holidays have been added yet. Click 'Add Holiday' to create one.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Holiday Name</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {holidays.map((holiday) => (
                  <TableRow key={holiday.id}>
                    <TableCell className="font-medium">{holiday.name}</TableCell>
                    <TableCell>{format(new Date(holiday.date), 'PPP')}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEditHoliday(holiday)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteHoliday(holiday.id)}>
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit Holiday" : "Add Holiday"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label htmlFor="holidayName" className="text-sm font-medium">Holiday Name</label>
              <Input 
                id="holidayName" 
                value={currentHoliday.name || ''} 
                onChange={(e) => setCurrentHoliday({...currentHoliday, name: e.target.value})}
                placeholder="Enter holiday name"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Holiday Date</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    {selectedDate ? (
                      format(selectedDate, 'PPP')
                    ) : (
                      <span>Pick a date</span>
                    )}
                    <CalendarIcon className="ml-auto h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveHoliday}>{isEditing ? "Update" : "Add"} Holiday</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default HolidaySettings;
