import { useState } from 'react';
import { Text } from 'react-native';
import Screen from '../components/Screen';
import { AppButton, Card, Field, Notice, PillTabs, Subtitle, Title } from '../components/UI';
import { useAuth } from '../context/AuthContext';

export default function SignupScreen({ navigation }) {
  const { register } = useAuth();
  const [accountType, setAccountType] = useState('personal');
  const [email, setEmail] = useState('');
  const [orgName, setOrgName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignup() {
    if (!email || !password) {
      setError('Please enter an email and password.');
      return;
    }
    if (accountType === 'organisation' && !orgName.trim()) {
      setError('Please add your organisation name.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await register(email, password, accountType, orgName);
    } catch (err) {
      setError(err.message || 'Unable to register.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen contentStyle={{ justifyContent: 'center' }}>
      <Card style={{ padding: 22 }}>
        <Title>Create Account</Title>
        <Subtitle>Set up a mobile-friendly EcoTrack account and bring the same backend data into a native app flow.</Subtitle>
        <PillTabs
          value={accountType}
          onChange={setAccountType}
          options={[
            { label: 'Personal', value: 'personal' },
            { label: 'Organisation', value: 'organisation' },
          ]}
        />
        {error ? <Notice type="error">{error}</Notice> : null}
        {accountType === 'organisation' ? (
          <Field
            label="Organisation Name"
            value={orgName}
            onChangeText={setOrgName}
            placeholder="Acme Corporation"
          />
        ) : null}
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
        />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Choose a strong password"
          secureTextEntry
        />
        <AppButton title={loading ? 'Creating account...' : 'Sign Up'} onPress={handleSignup} disabled={loading} />
        <Text
          onPress={() => navigation.navigate('Login')}
          style={{ color: '#9bb3c8', textAlign: 'center', marginTop: 6 }}
        >
          Already have an account? Sign in
        </Text>
      </Card>
    </Screen>
  );
}
