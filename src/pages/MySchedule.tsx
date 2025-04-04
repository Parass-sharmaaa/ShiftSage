
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

// Sample schedule data
const scheduleData = {
  currentWeek: [
    { day: 'Monday', date: '2023-05-22', start: '08:00', end: '16:00', type: 'regular' },
    { day: 'Tuesday', date: '2023-05-23', start: '08:00', end: '16:00', type: 'regular' },
    { day: 'Wednesday', date: '2023-05-24', start: '08:00', end: '16:00', type: 'regular' },
    { day: 'Thursday', date: '2023-05-25', start: '08:00', end: '17:30', type: 'overtime' },
    { day: 'Friday', date: '2023-05-26', start: '08:00', end: '16:00', type: 'regular' },
    { day: 'Saturday', date: '2023-05-27', start: '', end: '', type: 'off' },
    { day: 'Sunday', date: '2023-05-28', start: '', end: '', type: 'off' }
  ],
  nextWeek: [
    { day: 'Monday', date: '2023-05-29', start: '08:00', end: '16:00', type: 'regular' },
    { day: 'Tuesday', date: '2023-05-30', start: '08:00', end: '16:00', type: 'regular' },
    { day: 'Wednesday', date: '2023-05-31', start: '08:00', end: '16:00', type: 'regular' },
    { day: 'Thursday', date: '2023-06-01', start: '08:00', end: '16:00', type: 'regular' },
    { day: 'Friday', date: '2023-06-02', start: '08:00', end: '18:00', type: 'overtime' },
    { day: 'Saturday', date: '2023-06-03', start: '', end: '', type: 'off' },
    { day: 'Sunday', date: '2023-06-04', start: '', end: '', type: 'off' }
  ]
};

const MySchedule = () => {
  const { user } = useAuth();
  const [activeWeek, setActiveWeek] = useState<'currentWeek' | 'nextWeek'>('currentWeek');
  
  if (!user) return null;
  
  const schedule = scheduleData[activeWeek];
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Schedule</h1>
        <p className="text-muted-foreground">
          View your work schedule and overtime assignments
        </p>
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
                  
                  const isToday = new Date(shift.date).toDateString() === new Date().toDateString();
                  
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
            <p>Department: {user.department}</p>
            <p>Position: {user.position}</p>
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
