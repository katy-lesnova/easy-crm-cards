const { Client } = require('@hubspot/api-client');

const TASK_TO_DEAL = 216; // HubSpot's built-in association type

// Creates the call task the card suggests, assigned to whoever pressed the button.
exports.main = async ({ parameters = {} }) => {
  const { dealId, ownerEmail, subject, body } = parameters;
  if (!dealId || !subject) return { statusCode: 400, body: { ok: false } };

  const crm = new Client({ accessToken: process.env.PRIVATE_APP_ACCESS_TOKEN }).crm;
  try {
    const owners = await crm.owners.ownersApi.getPage(ownerEmail);
    await crm.objects.tasks.basicApi.create({
      properties: {
        hs_task_type: 'CALL',
        hs_task_subject: subject,
        hs_task_body: body ?? '',
        hs_timestamp: new Date().toISOString(),
        hubspot_owner_id: owners.results[0]?.id ?? '',
      },
      associations: [{
        to: { id: String(dealId) },
        types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: TASK_TO_DEAL }],
      }],
    });
    return { statusCode: 200, body: { ok: true } };
  } catch (error) {
    console.error('create_call_task', dealId, error.message);
    return { statusCode: 502, body: { ok: false } };
  }
};
