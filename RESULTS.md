# Results

Links to fill in before sending:

- Repo: TODO
- Live API: TODO
- Agentplace agent: TODO

## What I tested

I tested the API directly first. The agent column stays TODO until I run the
same cases through the agent. I do not want to claim results I have not seen.

| Case | API result | Agent said |
| --- | --- | --- |
| Stock for PRD-001 | 200, 24 in stock | TODO |
| Stock for PRD-002 | 200, out of stock | TODO |
| Status for ORD-002 | 200, shipped | TODO |
| Stock for PRD-999 | 404, product not found | TODO |
| Status for ORD-999 | 404, order not found | TODO |
| Stock for abc | 400, invalid product ID | TODO |
| No token | 401, unauthorized | TODO |
| POST to stock route | 405, only GET works | TODO |

Automated tests cover these cases too. `npm test` passes 12 of 12.
The tests inject sample data. The deployed API reads from PostgreSQL.

The order response has no customer name on purpose. The agent does not need it.

## Email draft

Subject: Application: Backend Engineer

Hi Nikita,

I finished the test task. I built a small TypeScript API with 10 sample products
and 10 sample orders. It has stock and order status endpoints with bearer auth
and validation. Then I connected it to a Luna store agent in Agentplace.

Repo: TODO
Live API: TODO
Agent: TODO
Results: TODO link or attached file

I tested existing records, unknown records, invalid IDs and a request without
a token. The results file shows what the agent said in each case.

Thanks for your time. I am happy to walk through the code on a call.

Best regards,
Omar Faruk
+880 1839-467728
