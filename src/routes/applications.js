// src/routes/applications.js
import { Router } from 'express';
import { WorkflowNotFoundError } from '@temporalio/client';
import { screeningWorkflow } from '../workflow.js';
export default function applicationRoutes(temporalClient) {
  const router = Router();

  // POST /applications
  router.post('/', async (req, res) => {
    const { applicantId, income, debtAmount } = req.body;

    // Validate
    if (
      typeof applicantId !== 'string' || !applicantId ||
      typeof income !== 'number' ||
      typeof debtAmount !== 'number'
    ) {
      return res.status(400).json({ error: 'applicantId (string), income (number), and debtAmount (number) are required' });
    }

    const workflowId = `screening-${applicantId}-${Date.now()}`;

    await temporalClient.workflow.start(screeningWorkflow, {
      taskQueue: 'loan-screening',
      workflowId,
      args: [{ applicantId, income, debtAmount }],
    });

    return res.status(202).json({ workflowId });
  });

  // GET /applications/:workflowId
  router.get('/:workflowId', async (req, res) => {
    const { workflowId } = req.params;

    try {
      const handle = temporalClient.workflow.getHandle(workflowId);
      const result = await handle.result({ timeout: '10s' });
      return res.status(200).json(result);
    } catch (err) {
      if (err instanceof WorkflowNotFoundError) {
        return res.status(404).json({ error: 'Workflow not found' });
      }
      throw err;
    }
  });

  return router;
}