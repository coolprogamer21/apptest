import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import despia from 'despia-native';

interface PushSubscriptionRow {
  id: string;
  subscription: {
    platform?: string;
    enabled?: boolean;
    native_token?: string;
    onesignal_external_id?: string;
  };
  updated_at: string;
  created_at: string;
}

export const PushStatusDebug = () => {
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useState<PushSubscriptionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [relinking, setRelinking] = useState(false);

  const fetchSubscriptions = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('push_subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setSubscriptions((data as PushSubscriptionRow[]) || []);
    } catch (err) {
      console.error('Failed to fetch subscriptions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, [user?.id]);

  const handleRelink = async () => {
    if (!user?.id) {
      toast.error('You must be logged in');
      return;
    }

    setRelinking(true);
    try {
      // Try Despia bridge
      try {
        despia(`setonesignalplayerid://?user_id=${user.id}`);
      } catch (e) {
        console.warn('Despia bridge call failed:', e);
      }

      // Create stable subscription record
      const subscription = {
        enabled: true,
        platform: 'despia',
        onesignal_external_id: user.id,
      };

      const { error } = await supabase.from('push_subscriptions').upsert({
        user_id: user.id,
        subscription: subscription,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id,subscription',
      });

      if (error) {
        console.error('Re-link failed:', error.message, error.code, error.details);
        toast.error('Re-link failed: ' + error.message);
      } else {
        toast.success('Device re-linked successfully!');
        await fetchSubscriptions();
      }
    } catch (err) {
      console.error('Re-link error:', err);
      toast.error('Failed to re-link device');
    } finally {
      setRelinking(false);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleString();
    } catch {
      return dateStr;
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3 sm:pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <Wifi className="h-4 w-4 sm:h-5 sm:w-5" />
              Push Status (Debug)
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              View your push notification subscriptions
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchSubscriptions}
            disabled={loading}
            className="h-8"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 px-3 sm:px-6">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : subscriptions.length === 0 ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-destructive">
              <WifiOff className="h-4 w-4" />
              No subscriptions found for your account
            </div>
            <p className="text-xs text-muted-foreground">
              Push notifications won't work until a subscription is registered.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Found {subscriptions.length} subscription(s):
            </p>
            {subscriptions.map((sub) => (
              <div
                key={sub.id}
                className="p-3 rounded-md border bg-muted/30 space-y-1"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant={sub.subscription?.enabled !== false ? 'default' : 'secondary'}>
                    {sub.subscription?.platform || 'unknown'}
                  </Badge>
                  {sub.subscription?.enabled !== false && (
                    <Badge variant="outline" className="text-xs">Enabled</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Last updated: {formatDate(sub.updated_at)}
                </p>
                {sub.subscription?.native_token && (
                  <p className="text-xs text-muted-foreground truncate max-w-full">
                    Token: {sub.subscription.native_token.slice(0, 20)}...
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        <Button
          onClick={handleRelink}
          disabled={relinking}
          variant="outline"
          className="w-full gap-2 h-10"
        >
          <RefreshCw className={`h-4 w-4 ${relinking ? 'animate-spin' : ''}`} />
          {relinking ? 'Re-linking...' : 'Re-link Device'}
        </Button>
      </CardContent>
    </Card>
  );
};
