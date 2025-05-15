import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/auth";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon } from "lucide-react";

// Generate current week dates
const getCurrentWeekDates = () => {
  const today = new Date();
  const currentDay = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
  const diff = today.getDate() - currentDay + (currentDay === 0 ? -6 : 1); // Adjust to get Monday
  
  const monday = new Date(today.setDate(diff));
  
  return Array(7).fill(null).map((_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date;
  });
};

// Generate next week dates
const getNextWeekDates = () => {
  const nextWeek = getCurrentWeekDates();
  return nextWeek.map(date => {
    const nextDate = new Date(date);
    nextDate.setDate(date.getDate() + 7);
    return nextDate;
  });
};

// Format date to YYYY-MM-DD
const formatDate = (date: Date) => {
  return date.toISOString().split('T')[0];
};

// Day name
const getDayName = (date: Date) => {
  return date.toLocaleDateString('en-US', { weekday: 'long' });
};

// Generate schedule data for current and next week
const generateScheduleData = () => {
  const currentWeekDates = getCurrentWeekDates();
  const nextWeekDates = getNextWeekDates();
  
  // Generate current week schedule
  const currentWeek = currentWeekDates.map((date, index) => {
    // Weekend days off
    if (index >= 5) { // Saturday and Sunday
      return {
        day: getDayName(date),
        date: formatDate(date),
        start: '',
        end: '',
        type: 'off'
      };
    }
    
    // Add some overtime on Thursday
    if (index === 3) {
      return {
        day: getDayName(date),
        date: formatDate(date),
        start: '08:00',
        end: '17:30',
        type: 'overtime'
      };
    }
    
    // Regular workday
    return {
      day: getDayName(date),
      date: formatDate(date),
      start: '08:00',
      end: '16:00',
      type: 'regular'
    };
  });
  
  // Generate next week schedule
  const nextWeek = nextWeekDates.map((date, index) => {
    // Weekend days off
    if (index >= 5) { // Saturday and Sunday
      return {
        day: getDayName(date),
        date: formatDate(date),
        start: '',
        end: '',
        type: 'off'
      };
    }
    
    // Add some overtime on Friday for next week
    if (index === 4) {
      return {
        day: getDayName(date),
        date: formatDate(date),
        start: '08:00',
        end: '18:00',
        type: 'overtime'
      };
    }
    
    // Regular workday
    return {
      day: getDayName(date),
      date: formatDate(date),
      start: '08:00',
      end: '16:00',
      type: 'regular'
    };
  });
  
  return {
    currentWeek,
    nextWeek
  };
};

const scheduleData = generateScheduleData();

const MySchedule = () => {
  const { user } = useAuth();
  const [activeWeek, setActiveWeek] = useState<'currentWeek' | 'nextWeek'>('currentWeek');
  
  if (!user) return null;
  
  const schedule = scheduleData[activeWeek];
  const today = new Date().toDateString();
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Schedule</h1>
          <p className="text-muted-foreground">
            View your work schedule and overtime assignments
          </p>
        </div>
        <CalendarIcon className="h-6 w-6 text-muted-foreground" />
      </div>
      
      <div className="flex space-x-2 mb-4">
        <button
          onClick={() => setActiveWeek('currentWeek')}
          className={`px-4 py-2 text-sm font-medium rounded-md ${
            activeWeek === 'currentWeek'
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-secondary-foreground'
          }`}
        >
          Current Week
        </button>
        <button
          onClick={() => setActiveWeek('nextWeek')}
          className={`px-4 py-2 text-sm font-medium rounded-md ${
            activeWeek === 'nextWeek'
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-secondary-foreground'
          }`}
        >
          Next Week
        </button>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>
            {activeWeek === 'currentWeek' ? 'Current Week Schedule' : 'Next Week Schedule'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Day</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Start Time</TableHead>
                  <TableHead>End Time</TableHead>
                  <TableHead>Hours</TableHead>
                  <TableHead>Type</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schedule.map((shift) => {
                  const startTime = shift.start ? new Date(`2000-01-01T${shift.start}`) : null;
                  const endTime = shift.end ? new Date(`2000-01-01T${shift.end}`) : null;
                  
                  let hours = 0;
                  if (startTime && endTime) {
                    hours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
                  }
                  
                  const isToday = new Date(shift.date).toDateString() === today;
                  
                  return (
                    <TableRow
                      key={shift.date} 
                      className={`
                        ${isToday ? 'bg-blue-500/10 dark:bg-blue-500/20' : ''} 
                        ${shift.type === 'overtime' ? 'bg-amber-500/10 dark:bg-amber-500/20' : ''}
                      `}
                    >
                      <TableCell>{shift.day}</TableCell>
                      <TableCell>
                        {new Date(shift.date).toLocaleDateString()}
                        {isToday && (
                          <Badge variant="outline" className="ml-2 bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100">
                            Today
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {shift.start ? new Date(`2000-01-01T${shift.start}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                      </TableCell>
                      <TableCell>
                        {shift.end ? new Date(`2000-01-01T${shift.end}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                      </TableCell>
                      <TableCell>
                        {hours > 0 ? hours : '-'}
                      </TableCell>
                      <TableCell>
                        {shift.type === 'regular' && (
                          <span className="text-green-600 dark:text-green-400 font-medium">Regular</span>
                        )}
                        {shift.type === 'overtime' && (
                          <span className="text-amber-600 dark:text-amber-400 font-medium">Overtime</span>
                        )}
                        {shift.type === 'off' && (
                          <span className="text-muted-foreground">Day Off</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          
          <div className="mt-4 text-sm text-muted-foreground">
            <p>Your assigned shift: {user.shift} Shift</p>
            <p>Department: {Array.isArray(user.department) ? user.department.join(', ') : user.department}</p>
            <p>Position: {user.position || 'Not assigned'}</p>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Schedule Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border border-border bg-background"></div>
              <span>Regular Shift</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border border-border bg-amber-500/10 dark:bg-amber-500/20"></div>
              <span>Overtime Shift</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border border-border bg-blue-500/10 dark:bg-blue-500/20"></div>
              <span>Today</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MySchedule;
