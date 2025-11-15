// Ziggy route helper
declare function route(name?: string, params?: any): string & { 
    current: (name?: string) => boolean 
};



