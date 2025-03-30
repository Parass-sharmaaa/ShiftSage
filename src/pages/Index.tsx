
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Clock, FileSpreadsheet, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const Index = () => {
  const { user } = useAuth();

  return (
    <div className="container mx-auto p-6">
      <section className="mb-10">
        <div className="flex flex-col items-center text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
            Welcome to ShiftSage
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Streamline your overtime management process with our intuitive platform
          </p>
        </div>

        {user ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
            <Card className="bg-gradient-to-br from-card to-blue-50 dark:from-card dark:to-blue-950/30 animate-fade-in">
              <CardHeader className="pb-2">
                <div className="bg-primary/10 p-2 rounded-full w-fit mb-2">
                  <Clock className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">My Requests</CardTitle>
                <CardDescription>View your overtime requests</CardDescription>
              </CardHeader>
              <CardFooter className="pt-2">
                <Button asChild variant="outline" className="w-full">
                  <Link to="/my-requests">View Requests</Link>
                </Button>
              </CardFooter>
            </Card>

            <Card className="bg-gradient-to-br from-card to-green-50 dark:from-card dark:to-green-950/30 animate-fade-in [animation-delay:100ms]">
              <CardHeader className="pb-2">
                <div className="bg-green-500/10 p-2 rounded-full w-fit mb-2">
                  <FileSpreadsheet className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle className="text-xl">Submit Request</CardTitle>
                <CardDescription>Create a new overtime request</CardDescription>
              </CardHeader>
              <CardFooter className="pt-2">
                <Button asChild variant="outline" className="w-full">
                  <Link to="/submit-request">New Request</Link>
                </Button>
              </CardFooter>
            </Card>

            {(user.role === 'manager' || user.role === 'senior_management' || user.role === 'administrator') && (
              <Card className="bg-gradient-to-br from-card to-amber-50 dark:from-card dark:to-amber-950/30 animate-fade-in [animation-delay:200ms]">
                <CardHeader className="pb-2">
                  <div className="bg-amber-500/10 p-2 rounded-full w-fit mb-2">
                    <CheckCircle className="h-6 w-6 text-amber-600" />
                  </div>
                  <CardTitle className="text-xl">Pending Requests</CardTitle>
                  <CardDescription>Review pending overtime requests</CardDescription>
                </CardHeader>
                <CardFooter className="pt-2">
                  <Button asChild variant="outline" className="w-full">
                    <Link to="/pending-requests">Review</Link>
                  </Button>
                </CardFooter>
              </Card>
            )}

            {(user.role === 'senior_management' || user.role === 'administrator') && (
              <Card className="bg-gradient-to-br from-card to-purple-50 dark:from-card dark:to-purple-950/30 animate-fade-in [animation-delay:300ms]">
                <CardHeader className="pb-2">
                  <div className="bg-purple-500/10 p-2 rounded-full w-fit mb-2">
                    <Users className="h-6 w-6 text-purple-600" />
                  </div>
                  <CardTitle className="text-xl">Department Overview</CardTitle>
                  <CardDescription>View department statistics</CardDescription>
                </CardHeader>
                <CardFooter className="pt-2">
                  <Button asChild variant="outline" className="w-full">
                    <Link to="/department">View Stats</Link>
                  </Button>
                </CardFooter>
              </Card>
            )}
          </div>
        ) : (
          <Card className="max-w-3xl mx-auto animate-fade-in bg-gradient-to-br from-card to-blue-50/50 dark:from-card dark:to-blue-950/30">
            <CardHeader>
              <CardTitle className="text-2xl text-center">Get Started with ShiftSage</CardTitle>
              <CardDescription className="text-center">
                The most efficient way to manage overtime requests
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-4">
              <div className="max-w-lg text-center">
                <p className="mb-4">
                  ShiftSage provides a streamlined solution for managing overtime requests, approvals, and tracking.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                    <span>Simple request submission</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                    <span>Clear approval workflow</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                    <span>Real-time notifications</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                    <span>Department analytics</span>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-center">
              <Button asChild size="lg" className="w-full md:w-auto">
                <Link to="/login">Get Started</Link>
              </Button>
            </CardFooter>
          </Card>
        )}
      </section>
    </div>
  );
};

export default Index;
