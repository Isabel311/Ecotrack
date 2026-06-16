import { useState } from 'react';
import { Text, View } from 'react-native';
import Screen from '../components/Screen';
import { AppButton, Card, Field, Notice, PillTabs, StatCard, Subtitle, Title } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { analyzePersonal, fetchTrendingSolutions } from '../services/api';

export default function CalculatorScreen() {
  const { user } = useAuth();
  const { calculatorForm, setCalculatorForm, lastResult, setLastResult, setTrending } = useApp();
  const [activeTab, setActiveTab] = useState('analysis');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function updateField(key, value) {
    setCalculatorForm((current) => ({ ...current, [key]: value }));
  }

  async function handleAnalyze() {
    setLoading(true);
    setError('');
    try {
      const payload = {
        screen_time: Number(calculatorForm.screen_time),
        usage_type: calculatorForm.usage_type,
        charging_freq: Number(calculatorForm.charging_freq),
        distance: Number(calculatorForm.distance),
        fuel_type: calculatorForm.fuel_type,
        prev_screen_time: calculatorForm.prev_screen_time
          ? Number(calculatorForm.prev_screen_time)
          : undefined,
        user_id: user?.email || undefined,
      };
      const result = await analyzePersonal(payload);
      setLastResult(result);
      setActiveTab('analysis');
      try {
        const trends = await fetchTrendingSolutions({
          ...payload,
          category: result.category || 'Medium',
        });
        setTrending(trends);
      } catch {
        setTrending(null);
      }
    } catch (err) {
      setError(err.message || 'Unable to analyse your carbon footprint.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Title>AI Carbon Calculator</Title>
      <Subtitle>Manual mobile version of the web calculator with the same `/api/analyze/personal` backend route.</Subtitle>

      <Card>
        <Field
          label="Screen time (hours)"
          value={calculatorForm.screen_time}
          onChangeText={(value) => updateField('screen_time', value)}
          keyboardType="numeric"
        />
        <Field
          label="Charging frequency per day"
          value={calculatorForm.charging_freq}
          onChangeText={(value) => updateField('charging_freq', value)}
          keyboardType="numeric"
        />
        <Field
          label="Usage type"
          value={calculatorForm.usage_type}
          onChangeText={(value) => updateField('usage_type', value)}
          placeholder="normal, streaming, gaming"
        />
        <Field
          label="Distance travelled (km)"
          value={calculatorForm.distance}
          onChangeText={(value) => updateField('distance', value)}
          keyboardType="numeric"
        />
        <Field
          label="Fuel type"
          value={calculatorForm.fuel_type}
          onChangeText={(value) => updateField('fuel_type', value)}
          placeholder="petrol, diesel, electric"
        />
        <Field
          label="Yesterday's screen time (optional)"
          value={calculatorForm.prev_screen_time}
          onChangeText={(value) => updateField('prev_screen_time', value)}
          keyboardType="numeric"
        />
        {error ? <Notice type="error">{error}</Notice> : null}
        <AppButton title={loading ? 'Analysing...' : 'Analyse footprint'} onPress={handleAnalyze} disabled={loading} />
      </Card>

      {lastResult ? (
        <>
          <PillTabs
            value={activeTab}
            onChange={setActiveTab}
            options={[
              { label: 'Analysis', value: 'analysis' },
              { label: 'Suggestions', value: 'suggestions' },
            ]}
          />

          {activeTab === 'analysis' ? (
            <View style={{ gap: 12 }}>
              <StatCard label="Total CO2" value={`${Number(lastResult.total_carbon_kg || 0).toFixed(3)} kg`} />
              <StatCard label="Category" value={lastResult.category || 'Unknown'} tone="warning" />
              <StatCard label="Eco score" value={`${lastResult.eco_score ?? 0}/100`} tone="success" />
              {lastResult.insight ? (
                <Card>
                  <Text style={{ color: '#e6eef7', fontSize: 17, fontWeight: '800' }}>AI insight</Text>
                  <Text style={{ color: '#9bb3c8', lineHeight: 21 }}>{lastResult.insight}</Text>
                </Card>
              ) : null}
            </View>
          ) : (
            <Card>
              <Text style={{ color: '#e6eef7', fontSize: 17, fontWeight: '800' }}>Suggestions</Text>
              {(lastResult.suggestions || []).length === 0 ? (
                <Text style={{ color: '#9bb3c8' }}>No suggestions returned yet.</Text>
              ) : (
                (lastResult.suggestions || []).map((item, index) => {
                  const text = typeof item === 'string' ? item : item.suggestion;
                  return (
                    <View key={`${text}-${index}`} style={{ gap: 4 }}>
                      <Text style={{ color: '#35d49a', fontWeight: '800' }}>{index + 1}. {text}</Text>
                      {typeof item === 'object' && item.impact_estimate ? (
                        <Text style={{ color: '#9bb3c8' }}>{item.impact_estimate}</Text>
                      ) : null}
                    </View>
                  );
                })
              )}
            </Card>
          )}
        </>
      ) : null}
    </Screen>
  );
}
