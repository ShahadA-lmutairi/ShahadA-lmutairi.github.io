# Nawah (نواة)

A small character-level Arabic language model that trains live in the browser.

**Live demo:** https://shahada-lmutairi.github.io/nawah/

## What it does

- Learns to predict the next Arabic letter from the previous eight
- Shows the hidden layer and the top predictions while it writes
- Measures loss on hidden text and compares it with random guessing and a bigram baseline
- Lets you switch dropout and weight decay on or off to see how memorizing changes
- Checks its own gradients against numerical estimates
- Trains on your own Arabic text, which stays in your browser

## Model

| Part | Value |
| --- | --- |
| Context | 8 letters |
| Letter embedding | 16 |
| Hidden layer | 96 units, tanh |
| Weights | 16,791 with the default text |
| Optimizer | Adam, batch size 32 |
| Training | 3,000 steps |

## Sample result

Loss on the hidden 10% of the default text (cross-entropy, lower is better). Numbers change slightly on each run.

| Method | Loss |
| --- | --- |
| Random guess | 3.66 |
| Bigram | 2.70 |
| Nawah, best result | about 2.57 |

The best result is the lowest point on the hidden text during training, so it is a little optimistic.

## Limits

The training text is short and was written for this demo. The model learns what words look like, not what they mean, so many words are misspelled.

## Next steps

- Rebuild the model in Python
- Move from letters to subword units that handle Arabic roots, prefixes and suffixes
- Add a database and an API

## Run it

Open `index.html` in any modern browser. There is nothing to install.
