# Client-side status enums

The public HTML bootstraps these JavaScript enum values. This is
**client-derived domain information**, not proof of API validation rules.
The observed `agents:fetch` and `query:fetch` status fields were JSON
strings even though these JavaScript constants are numbers.

| `SENT_TYPE` key | Value |
| --- | ---: |
| `empty` | -1 |
| `added` | 0 |
| `snail` | 1 |
| `email` | 2 |
| `form` | 3 |
| `live` | 4 |
| `ref` | 5 |
| `withdraw` | 6 |
| `qm` | 7 |
| `unknown` | 20 |

| `REPLY_TYPE` key | Value |
| --- | ---: |
| `reject` | 4 |
| `partial` | 5 |
| `full` | 6 |
| `closed` | 7 |
| `revise` | 9 |
| `offer` | 10 |
| `more` | 11 |
| `withdraw` | 12 |

Other page constants include `REJECT_TYPE` (`form: 1`, `helpful: 2`) and
`SUB_TYPE` (`partial: 1`, `full: 2`). Whether every field accepts every
constant, how unset values are represented, and whether writes accept
numeric strings remain unverified. Never assume that the presentation
`qstatus` object is an exhaustive replacement for these fields.
