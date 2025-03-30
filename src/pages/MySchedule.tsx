
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";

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
              ? 'bg-primary text-white'
              : 'bg-secondary text-secondary-foreground'
          }`}
        >
          Current Week
        </button>
        <button
          onClick={() => setActiveWeek('nextWeek')}
          className={`px-4 py-2 text-sm font-medium rounded-md ${
            activeWeek === 'nextWeek'
              ? 'bg-primary text-white'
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
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-muted">
                  <th className="border px-4 py-2 text-left">Day</th>
                  <th className="border px-4 py-2 text-left">Date</th>
                  <th className="border px-4 py-2 text-left">Start Time</th>
                  <th className="border px-4 py-2 text-left">End Time</th>
                  <th className="border px-4 py-2 text-left">Hours</th>
                  <th className="border px-4 py-2 text-left">Type</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((shift) => {
                  const startTime = shift.start ? new Date(`2000-01-01T${shift.start}`) : null;
                  const endTime = shift.end ? new Date(`2000-01-01T${shift.end}`) : null;
                  
                  let hours = 0;
                  if (startTime && endTime) {
                    hours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
                  }
                  
                  const isToday = new Date(shift.date).toDateString() === new Date().toDateString();
                  
                  return (
                    <tr 
                      key={shift.date} 
                      className={`${isToday ? 'bg-blue-50' : ''} ${
                        shift.type === 'overtime' ? 'bg-yellow-50' : ''
                      }`}
                    >
                      <td className="border px-4 py-2">{shift.day}</td>
                      <td className="border px-4 py-2">
                        {new Date(shift.date).toLocaleDateString()}
                        {isToday && <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">Today</span>}
                      </td>
                      <td className="border px-4 py-2">
                        {shift.start ? new Date(`2000-01-01T${shift.start}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                      </td>
                      <td className="border px-4 py-2">
                        {shift.end ? new Date(`2000-01-01T${shift.end}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                      </td>
                      <td className="border px-4 py-2">
                        {hours > 0 ? hours : '-'}
                      </td>
                      <td className="border px-4 py-2">
                        {shift.type === 'regular' && <span className="text-green-600">Regular</span>}
                        {shift.type === 'overtime' && (
                          <span className="text-amber-600 font-medium">Overtime</span>
                        )}
                        {shift.type === 'off' && <span className="text-gray-500">Day Off</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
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
              <div className="w-4 h-4 bg-white border"></div>
              <span>Regular Shift</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-yellow-50 border"></div>
              <span>Overtime Shift</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-blue-50 border"></div>
              <span>Today</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MySchedule;
