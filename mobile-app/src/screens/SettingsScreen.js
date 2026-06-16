import { useState } from 'react';
import { Text } from 'react-native';
import Screen from '../components/Screen';
import { AppButton, Card, Field, Notice, Subtitle, Title } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { getApiBaseUrl, setApiBaseUrl } from '../services/api';

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const [apiUrl, setApiUrl] = useState(getApiBaseUrl());
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setApiBaseUrl(apiUrl);
    setSaved(true);
  }

  return (
    <Screen>
      <Title>Settings</Title>
      <Subtitle>Small setup screen for emulator and device connectivity, plus a safe logout path.</Subtitle>

      <Card>
        <Text style={{ color: '#e6eef7', fontSize: 17, fontWeight: '800' }}>Signed in as</Text>
        <Text style={{ color: '#9bb3c8' }}>{user?.email || 'Unknown user'}</Text>
        <Text style={{ color: '#6b879c', textTransform: 'capitalize' }}>{user?.accountType || 'personal'}</Text>
      </Card>

      <Card>
        <Field
          label="Backend API URL"
          value={apiUrl}
          onChangeText={(value) => {
            setApiUrl(value);
            setSaved(false);
          }}
          placeholder="http://10.0.2.2:5000"
        />
        <Notice>
          Android emulator usually needs `http://10.0.2.2:5000`. A real phone needs your computer's LAN IP, like `http://192.168.x.x:5000`.
        </Notice>
        {saved ? <Notice type="success">Saved. New requests will use this API base URL.</Notice> : null}
        <AppButton title="Save API URL" onPress={handleSave} />
      </Card>

      <AppButton title="Logout" onPress={logout} variant="secondary" />
    </Screen>
  );
}
