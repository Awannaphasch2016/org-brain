import { redirect } from 'next/navigation';
import { getActor } from '../lib/server/actor.js';

export default async function Home() {
  await getActor();
  redirect('/tasks');
}
