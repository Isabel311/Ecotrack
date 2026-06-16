import { useState } from 'react';
import { Text } from 'react-native';
import Screen from '../components/Screen';
import { AppButton, Card, Field, Notice, PillTabs, Subtitle, Title } from '../components/UI';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [accountType, setAccountType] = useState('personal');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await login(email, password, accountType);
    } catch (err) {
      setError(err.message || 'Unable to login.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen contentStyle={{ justifyContent: 'center' }}>
      <Card style={{ padding: 22 }}>
        <Title>ECO Track</Title>
        <Subtitle>Sign in to your carbon dashboard and continue tracking personal or organisation impact.</Subtitle>
        <PillTabs
          value={accountType}
          onChange={setAccountType}
          options={[
            { label: 'Personal', value: 'personal' },
            { label: 'Organisation', value: 'organisation' },
          ]}
        />
        {error ? <Notice type="error">{error}</Notice> : null}
        <Field
          label={accountType === 'organisation' ? 'Organisation Email' : 'Email'}
          value={email}
          onChangeText={setEmail}
          placeholder={accountType === 'organisation' ? 'admin@company.com' : 'you@example.com'}
          keyboardType="email-address"
        />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          secureTextEntry
        />
        <AppButton title={loading ? 'Signing in...' : 'Login'} onPress={handleLogin} disabled={loading} />
        <Text
          onPress={() => navigation.navigate('Signup')}
          style={{ color: '#9bb3c8', textAlign: 'center', marginTop: 6 }}
        >
          Need an account? Create one
        </Text>
      </Card>
    </Screen>
  );
}
