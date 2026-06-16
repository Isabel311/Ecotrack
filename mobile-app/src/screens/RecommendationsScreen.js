import { Text, View } from 'react-native';
import Screen from '../components/Screen';
import { Card, Notice, Subtitle, Title } from '../components/UI';
import { useApp } from '../context/AppContext';

export default function RecommendationsScreen() {
  const { trending, lastResult } = useApp();
  const solutions = trending?.trending_solutions || [];

  return (
    <Screen>
      <Title>Recommendations</Title>
      <Subtitle>Personalised action ideas and trending sustainability moves from the same AI pipeline as the web version.</Subtitle>

      {!lastResult ? (
        <Notice>Run the calculator first so the app can load tailored recommendations.</Notice>
      ) : null}

      {lastResult?.streak?.message ? <Notice type="success">{lastResult.streak.message}</Notice> : null}

      {solutions.length === 0 && lastResult ? (
        <Card>
          <Text style={{ color: '#e6eef7', fontSize: 17, fontWeight: '800' }}>No live trending data</Text>
          <Text style={{ color: '#9bb3c8', lineHeight: 21 }}>
            The calculator finished, but `/api/trending` did not return mobile recommendations yet. The analysis tab still contains your AI suggestions.
          </Text>
        </Card>
      ) : null}

      {solutions.map((item) => (
        <Card key={item.id || item.title}>
          <Text style={{ color: '#e6eef7', fontSize: 17, fontWeight: '800' }}>{item.title}</Text>
          <Text style={{ color: '#9bb3c8', lineHeight: 21 }}>{item.trend_msg}</Text>
          {item.impact ? <Text style={{ color: '#35d49a', fontWeight: '700' }}>Impact: {item.impact}</Text> : null}
          {item.global_stat ? <Text style={{ color: '#6b879c' }}>Global stat: {item.global_stat}</Text> : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(item.tags || []).map((tag) => (
              <View
                key={tag}
                style={{
                  backgroundColor: '#163145',
                  borderColor: '#1f425e',
                  borderWidth: 1,
                  borderRadius: 999,
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                }}
              >
                <Text style={{ color: '#9bb3c8', fontSize: 12 }}>#{tag}</Text>
              </View>
            ))}
          </View>
        </Card>
      ))}
    </Screen>
  );
}
