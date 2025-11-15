import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Home } from 'lucide-react';
import Lottie from 'lottie-react';
import { Suspense, useEffect, useState } from 'react';

interface Error404Props {
    message?: string;
}

// Skeleton Loading Component
function ErrorSkeleton() {
    return (
        <div className="max-w-xl w-full text-center space-y-4">
            {/* Animation Skeleton */}
            <div className="flex justify-center">
                <Skeleton className="w-32 h-32 sm:w-40 sm:h-40 rounded-full" />
            </div>
            
            {/* Error Code Skeleton */}
            <div className="space-y-2">
                <Skeleton className="h-20 w-40 mx-auto" />
                <Skeleton className="h-8 w-64 mx-auto" />
            </div>
            
            {/* Message Skeleton */}
            <div className="space-y-2">
                <Skeleton className="h-4 w-full max-w-md mx-auto" />
                <Skeleton className="h-4 w-3/4 mx-auto" />
            </div>
            
            {/* Buttons Skeleton */}
            <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
                <Skeleton className="h-10 w-full sm:w-32" />
                <Skeleton className="h-10 w-full sm:w-32" />
            </div>
        </div>
    );
}

// Error Content Component
function ErrorContent({ message, animationData }: { message: string; animationData: any }) {
    // Only render when animation is loaded
    if (!animationData) {
        return <ErrorSkeleton />;
    }

    return (
        <div className="max-w-xl w-full text-center space-y-4">
            {/* Lottie Animation */}
            <div className="flex justify-center">
                <div className="w-32 h-32 sm:w-40 sm:h-40">
                    <Lottie 
                        animationData={animationData}
                        loop={true}
                        autoplay={true}
                    />
                </div>
            </div>

            {/* Error Code & Title */}
            <div className="space-y-2">
                <h1 className="text-6xl sm:text-7xl font-bold bg-gradient-to-br from-muted-foreground to-muted-foreground/60 bg-clip-text text-transparent">
                    404
                </h1>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                    Halaman Tidak Ditemukan
                </h2>
            </div>

            {/* Error Message */}
            <p className="text-muted-foreground text-sm sm:text-base px-4">
                {message}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
                <Button 
                    variant="default" 
                    size="default"
                    asChild
                    className="gap-2"
                >
                    <Link href="/dashboard">
                        <Home className="w-4 h-4" />
                        Dashboard
                    </Link>
                </Button>
                
                <Button 
                    variant="outline" 
                    size="default"
                    onClick={() => window.history.back()}
                    className="gap-2"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Kembali
                </Button>
            </div>
        </div>
    );
}

export default function Error404({ message = 'Halaman yang Anda cari tidak ditemukan.' }: Error404Props) {
    const [animationData, setAnimationData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetch('/assets/animation/Spaceman.json')
            .then(response => response.json())
            .then(data => {
                setAnimationData(data);
                setIsLoading(false);
            })
            .catch(error => {
                console.error('Failed to load animation:', error);
                setIsLoading(false);
            });
    }, []);

    return (
        <div className="h-screen bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center p-4 overflow-hidden">
            <Head title="404 - Halaman Tidak Ditemukan" />
            
            <Suspense fallback={<ErrorSkeleton />}>
                {isLoading ? (
                    <ErrorSkeleton />
                ) : (
                    <ErrorContent message={message} animationData={animationData} />
                )}
            </Suspense>
        </div>
    );
}

