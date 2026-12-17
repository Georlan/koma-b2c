import { Redirect } from 'expo-router';
import { renaissanceQA } from '../../src/renaissance/gate';

export default function ClubeScreen() {
  if (!renaissanceQA) return <Redirect href="/" />;
  const { Club } = require('../../src/renaissance/home') as typeof import('../../src/renaissance/home');
  return <Club />;
}
