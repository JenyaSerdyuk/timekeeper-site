#!/bin/bash
# npm install && npx playwright install chromium && npm test   — every check; exit code is not 0 if any of them fails
cd "$(dirname "$0")/.."; mkdir -p qa-logs; bad=0
for t in order-validation.test requests.test google.test e2e/edge e2e/forms.e2e e2e/cart.e2e e2e/iorder.e2e e2e/buy.e2e e2e/site.e2e e2e/registry.e2e e2e/product.e2e e2e/buttons.e2e e2e/scroll.e2e e2e/gestures.e2e e2e/pages.e2e e2e/keys.e2e e2e/sale.e2e e2e/still.e2e e2e/qa.e2e e2e/tiles.e2e e2e/specs.e2e e2e/bday.e2e e2e/bar.e2e e2e/ride.e2e e2e/fit320.e2e; do
 node --no-warnings tests/$t.mjs > qa-logs/final-$(basename $t).log 2>&1; code=$?
 if [ $code -eq 0 ]; then echo "PASS $t"; else echo "FAIL $t (qa-logs/final-$(basename $t).log)"; bad=1; fi
done
exit $bad
