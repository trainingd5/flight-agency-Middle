

'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { searchAgencyFlights } from '@/lib/api';
import { FlightSearchFormbooking } from './components/FlightSearchFormbooking';
import { FlightCardbooking } from './components/FlightCardbooking';
import { PlaneLanding, Globe2, Zap, ShieldCheck, Loader2, Sparkles, Building2, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  const t = useTranslations('HomePage');
  const searchParams = useSearchParams();
  
  const [flights, setFlights] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0); 
  const [page, setPage] = useState(1); 
  
  const [isSearching, setIsSearching] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const origin = searchParams.get('origin');
  const destination = searchParams.get('destination');
  const date = searchParams.get('date');
  const hasSearched = !!(origin && destination && date);


  useEffect(() => {
    let isMounted = true;
    const fetchInitialData = async (o: string, d: string, dt: string) => {
      setIsSearching(true);
      setPage(1);
      
      
      const res = await searchAgencyFlights({ origin: o, destination: d, date: dt, page: 1, pageSize: 10 });
      
      if (isMounted) {
        setFlights(res.flights);
        setTotalCount(res.totalCount);
        setIsSearching(false);
      }
    };

    if (hasSearched) {
      fetchInitialData(origin, destination, date);
    } else {
      const today = format(new Date(), 'yyyy-MM-dd');
      setTimeout(() => {
        if (isMounted) fetchInitialData('ORD', 'ATL', today);
      }, 0);
    }
    return () => { isMounted = false; };
  }, [origin, destination, date, hasSearched]);


  const loadMoreFlights = async () => {
    setIsLoadingMore(true);
    const nextPage = page + 1;
    
    const o = hasSearched ? origin : 'ORD';
    const d = hasSearched ? destination : 'ATL';
    const dt = hasSearched ? date : format(new Date(), 'yyyy-MM-dd');
    
    const res = await searchAgencyFlights({ origin: o!, destination: d!, date: dt!, page: nextPage, pageSize: 10 });
    
    if (res.success) {
      setFlights(prev => [...prev, ...res.flights]); 
      
      setPage(nextPage);
    }
    setIsLoadingMore(false);
  };

  return (
    <main className="min-h-screen bg-slate-50 pb-12 font-sans text-sm">
      

      <div className="bg-emerald-950 pt-16 pb-24 px-4 text-center relative overflow-hidden">
        <h1 className="text-3xl md:text-4xl font-black text-white mb-4 tracking-tight">{t('Hero.title')}</h1>
        <p className="text-emerald-100 text-sm max-w-xl mx-auto font-medium mb-8">{t('Hero.subtitle')}</p>
      </div>

      <div className="container mx-auto px-4 relative z-20">
        <FlightSearchFormbooking />
      </div>

      <div className="container mx-auto px-4 mt-8 flex justify-center items-start gap-4">
        
        <aside className="hidden lg:flex w-52 sticky top-6 self-start flex-shrink-0">
          <div className="bg-white border border-slate-200 rounded-none h-[60rem] w-full flex items-center justify-center shadow-sm border-l-4 border-l-emerald-800">
            <span className="text-slate-200 font-black text-2xl uppercase tracking-[0.6em] [writing-mode:vertical-lr] rotate-180">Ads</span>
          </div>
        </aside>

        <section className="w-full max-w-4xl flex-shrink-0">
          {isSearching ? (
             <div className="py-20 flex flex-col items-center justify-center bg-white border border-slate-200 shadow-sm">
               <Loader2 className="w-10 h-10 animate-spin text-emerald-800 mb-4" />
               <p className="font-black text-emerald-900 uppercase tracking-widest text-[10px]">{t('Loading.findingTickets')}</p>
             </div>
          ) : flights && (
            <div className="space-y-3">
              <div className="bg-white p-3 border border-slate-200 flex justify-between items-center shadow-sm rounded-none">
                <div className="flex items-center gap-2">
                  {!hasSearched ? <Sparkles className="w-4 h-4 text-amber-500" /> : <Building2 className="w-4 h-4 text-emerald-600"/>}
                  <h2 className="text-[11px] font-black text-emerald-900 uppercase tracking-tighter">
                    {hasSearched ? t('Results.searchTitle') : t('Results.featuredTitle')}
                  </h2>
                </div>

                <div className="bg-emerald-50 px-2 py-1 text-emerald-800 font-black text-[10px] border border-emerald-100 uppercase tracking-wider">
                  {totalCount} {t('Results.ticketsCount')}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {flights.length > 0 ? (
                  <>
                    {flights.map((flight: any) => (
                      <FlightCardbooking key={flight.key} flight={flight} />
                    ))}
                    
                    {/* 🔥  Load More 🔥 */}
                    {flights.length < totalCount && (
                      <Button 
                        onClick={loadMoreFlights} 
                        disabled={isLoadingMore}
                        className="w-full h-12 bg-white border border-slate-300 text-emerald-800 hover:bg-emerald-50 hover:text-emerald-900 font-black uppercase tracking-widest rounded-none shadow-sm transition-colors mt-4"
                      >
                        {isLoadingMore ? <Loader2 className="w-4 h-4 animate-spin" /> : <><ChevronDown className="w-4 h-4 mr-2" /> Load More Flights</>}
                      </Button>
                    )}
                  </>
                ) : (
                  <div className="text-center py-20 bg-white border border-slate-200 shadow-sm rounded-none">
                    <PlaneLanding className="h-10 w-10 text-slate-200 mx-auto mb-3" />
                    <h3 className="font-black text-slate-800 text-xs uppercase tracking-widest mb-1">{t('Empty.noTicketsFound')}</h3>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                      {hasSearched ? t('Empty.searchedDesc', { origin: origin || '', destination: destination || '' }) : t('Empty.featuredDesc')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        <aside className="hidden lg:flex w-52 sticky top-6 self-start flex-shrink-0">
          <div className="bg-white border border-slate-200 rounded-none h-[60rem] w-full flex items-center justify-center shadow-sm border-r-4 border-r-emerald-800">
            <span className="text-slate-200 font-black text-2xl uppercase tracking-[0.6em] [writing-mode:vertical-lr]">Ads</span>
          </div>
        </aside>

      </div>


      <div className="container mx-auto px-4 mt-16 text-center max-w-4xl border-t border-slate-200 pt-12">

      </div>

    </main>
  );
}