import { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Screen from '../components/Screen';
import { Card, Notice, StatCard, Subtitle, Title } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { fetchActivities } from '../services/api';

function formatKg(value) {
  return `${Number(value || 0).toFixed(2)} kg`;
}

export default function DashboardScreen() {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadActivities = useCallback(async () => {
    try {
      const data = await fetchActivities();
      setActivities(data.activities || data || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load activities.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const total = activities.reduce((sum, item) => sum + Number(item.carbonEmission || 0), 0);
  const average = activities.length ? total / activities.length : 0;
  const latest = activities[activities.length - 1];

  return (
    <Screen
      contentStyle={{ gap: 18 }}
      scroll
    >
      <Title>{user?.accountType === 'organisation' ? 'Organisation' : 'Personal'} Dashboard</Title>
      <Subtitle>
        Mobile snapshot of your web dashboard with account-aware summaries and recent activity pulled from the same Flask API.
      </Subtitle>

      {error ? <Notice type="error">{error}</Notice> : null}

      <View style={{ gap: 12 }}>
        <StatCard label="Total emissions" value={formatKg(total)} helper={`${activities.length} recorded activities`} />
        <StatCard label="Average per entry" value={formatKg(average)} helper="Useful for spotting high-impact habits" tone="warning" />
        <StatCard
          label="Latest activity"
          value={latest?.type || 'No entries yet'}
          helper={latest ? formatKg(latest.carbonEmission) : 'Start logging from the web app or backend'}
          tone="success"
        />
      </View>

      <Card>
        <Text style={{ color: '#e6eef7', fontSize: 18, fontWeight: '800' }}>Recent activity</Text>
        {loading ? <Text style={{ color: '#9bb3c8' }}>Loading activity history...</Text> : null}
        {!loading && activities.length === 0 ? (
          <Notice>No activity has been logged yet. Once the backend starts receiving entries, they will show up here.</Notice>
        ) : null}
        {activities.slice(-5).reverse().map((item, index) => (
          <View
            key={`${item.type || 'activity'}-${index}`}
            style={{
              borderTopWidth: index === 0 ? 0 : 1,
              borderTopColor: '#173046',
              paddingTop: index === 0 ? 0 : 12,
              gap: 4,
            }}
          >
            <Text style={{ color: '#e6eef7', fontWeight: '700', textTransform: 'capitalize' }}>
              {item.type || 'activity'}
            </Text>
            <Text style={{ color: '#9bb3c8' }}>{formatKg(item.carbonEmission)}</Text>
            {item.description ? <Text style={{ color: '#6b879c' }}>{item.description}</Text> : null}
          </View>
        ))}
      </Card>

      <Card>
        <Text style={{ color: '#e6eef7', fontSize: 18, fontWeight: '800' }}>Mobile rollout note</Text>
        <Text style={{ color: '#9bb3c8', lineHeight: 21 }}>
          This first native version focuses on auth, dashboard visibility, AI calculator, and recommendations. Device tracking and charts can be added next once we decide which phone sensors and analytics packages you want.
        </Text>
      </Card>
    </Screen>
  );
}
