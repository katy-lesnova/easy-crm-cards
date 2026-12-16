import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Divider, Flex, Heading, LoadingSpinner, ProgressBar,
  StatusTag, Tag, Text, Tile, hubspot,
} from '@hubspot/ui-extensions';
import { CRM_FIELDS, readCustomer } from './customer.ts';
import { customerTime } from './customerTime.ts';
import { nextStep } from './hint.ts';
import { scoreCustomer } from './score.ts';

const PAYMENT = { monthly: 'Monthly plan', full: 'Full price', none: 'Not discussed' };

type Saving = 'idle' | 'saving' | 'saved' | 'failed';
type Load = (names: string[]) => Promise<Record<string, string | null>>;

hubspot.extend<'crm.record.tab'>(({ actions, context }) => (
  <CallCard load={actions.fetchCrmObjectProperties as Load} dealId={context.crm.objectId} ownerEmail={context.user.email} />
));

const Fact = ({ name, value, more }: { name: string; value: string; more?: string }) => (
  <Box flex={1}>
    <Text variant="microcopy">{name}</Text>
    <Text format={{ fontWeight: 'bold' }}>{value}</Text>
    {more && <Text>{more}</Text>}
  </Box>
);

const CallCard = ({ load, dealId, ownerEmail }: { load: Load; dealId: number; ownerEmail: string }) => {
  const [crm, setCrm] = useState<Record<string, string | null> | 'error' | null>(null);
  const [task, setTask] = useState<Saving>('idle');

  useEffect(() => {
    load(CRM_FIELDS).then(setCrm, () => setCrm('error'));
  }, [load]);

  if (crm === null) return <LoadingSpinner label="Reading the deal" />;
  if (crm === 'error') return <Alert variant="error" title="The deal could not be read. Reload the page." />;

  const now = new Date();
  const customer = readCustomer(crm);
  const score = scoreCustomer(customer, now);
  const hint = nextStep(customer, score, now);
  const { lastContact, lastCall } = customer;

  const createTask = async () => {
    setTask('saving');
    try {
      const answer = await hubspot.serverless<{ body: { ok: boolean } }>('create_call_task', {
        parameters: { dealId, ownerEmail, subject: hint.task, body: hint.text },
      });
      setTask(answer.body.ok ? 'saved' : 'failed');
    } catch {
      setTask('failed');
    }
  };

  return (
    <Flex direction="column" gap="medium">
      <Tile>
        <Flex justify="between" align="center">
          <Heading>{`${score.value} of 100, ${score.summary}`}</Heading>
          <StatusTag variant={score.level === 'high' ? 'success' : 'default'}>{score.advice}</StatusTag>
        </Flex>
        <ProgressBar value={score.value} maxValue={100} showPercentage={false} />
        <Flex gap="small" wrap="wrap">
          {score.reasons.map((r) => (
            <Tag key={r.text} variant={r.good ? 'success' : 'default'}>{`${r.good ? '+' : '−'} ${r.text}`}</Tag>
          ))}
        </Flex>
      </Tile>
      <Tile>
        <Flex gap="medium">
          <Fact
            name="Last contact"
            value={lastContact ? `${lastContact.channel}, ${lastContact.at.toLocaleDateString('en-US')}` : 'Nothing recorded'}
            more={lastContact?.text}
          />
          <Fact name="Last call result" value={lastCall ? `Talked for ${lastCall.minutes} min` : 'No calls yet'} more={lastCall?.result} />
        </Flex>
        <Divider />
        <Flex gap="medium">
          <Fact name="Payment option" value={PAYMENT[customer.paymentOption ?? 'none']} />
          <Fact name="Customer's time now" value={customerTime(customer.timeZone, now)?.text ?? 'Unknown'} />
        </Flex>
      </Tile>
      <Alert variant="info" title={hint.title}>{hint.text}</Alert>
      {hint.task !== '' && task !== 'saved' && (
        <Button variant="primary" disabled={task === 'saving'} onClick={createTask}>Create call task</Button>
      )}
      {task === 'saved' && <Text>Task created for today.</Text>}
      {task === 'failed' && <Alert variant="error" title="The task was not created. Try again." />}
    </Flex>
  );
};
