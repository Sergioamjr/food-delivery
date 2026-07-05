#!/bin/bash
set -e

echo "Creating SQS queues..."
awslocal sqs create-queue --queue-name payment-queue
awslocal sqs create-queue --queue-name payment-dlq
awslocal sqs create-queue --queue-name restaurant-queue
awslocal sqs create-queue --queue-name restaurant-dlq
awslocal sqs create-queue --queue-name notification-queue
awslocal sqs create-queue --queue-name notification-dlq
awslocal sqs create-queue --queue-name delivery-queue
awslocal sqs create-queue --queue-name delivery-dlq
awslocal sqs create-queue --queue-name order-queue
awslocal sqs create-queue --queue-name order-dlq

echo "Creating SNS topics..."
ORDER_PLACED_ARN=$(awslocal sns create-topic --name order-placed --query TopicArn --output text)
PAYMENT_CONFIRMED_ARN=$(awslocal sns create-topic --name payment-confirmed --query TopicArn --output text)
awslocal sns create-topic --name payment-failed
awslocal sns create-topic --name delivery-status-updated
RESTAURANT_ORDER_ACCEPTED_ARN=$(awslocal sns create-topic --name restaurant-order-accepted --query TopicArn --output text)
RESTAURANT_ORDER_REJECTED_ARN=$(awslocal sns create-topic --name restaurant-order-rejected --query TopicArn --output text)
RESTAURANT_ORDER_STATUS_UPDATED_ARN=$(awslocal sns create-topic --name restaurant-order-status-updated --query TopicArn --output text)

echo "Subscribing queues to order.placed..."
PAYMENT_ARN=$(awslocal sqs get-queue-attributes \
  --queue-url $(awslocal sqs get-queue-url --queue-name payment-queue --query QueueUrl --output text) \
  --attribute-names QueueArn --query Attributes.QueueArn --output text)
awslocal sns subscribe --topic-arn $ORDER_PLACED_ARN --protocol sqs --notification-endpoint $PAYMENT_ARN

RESTAURANT_ARN=$(awslocal sqs get-queue-attributes \
  --queue-url $(awslocal sqs get-queue-url --queue-name restaurant-queue --query QueueUrl --output text) \
  --attribute-names QueueArn --query Attributes.QueueArn --output text)
awslocal sns subscribe --topic-arn $ORDER_PLACED_ARN --protocol sqs --notification-endpoint $RESTAURANT_ARN

NOTIFICATION_ARN=$(awslocal sqs get-queue-attributes \
  --queue-url $(awslocal sqs get-queue-url --queue-name notification-queue --query QueueUrl --output text) \
  --attribute-names QueueArn --query Attributes.QueueArn --output text)
awslocal sns subscribe --topic-arn $ORDER_PLACED_ARN --protocol sqs --notification-endpoint $NOTIFICATION_ARN

echo "Subscribing queues to payment.confirmed..."
DELIVERY_ARN=$(awslocal sqs get-queue-attributes \
  --queue-url $(awslocal sqs get-queue-url --queue-name delivery-queue --query QueueUrl --output text) \
  --attribute-names QueueArn --query Attributes.QueueArn --output text)
awslocal sns subscribe --topic-arn $PAYMENT_CONFIRMED_ARN --protocol sqs --notification-endpoint $DELIVERY_ARN
awslocal sns subscribe --topic-arn $PAYMENT_CONFIRMED_ARN --protocol sqs --notification-endpoint $NOTIFICATION_ARN

echo "Subscribing order-queue to restaurant order events..."
ORDER_ARN=$(awslocal sqs get-queue-attributes \
  --queue-url $(awslocal sqs get-queue-url --queue-name order-queue --query QueueUrl --output text) \
  --attribute-names QueueArn --query Attributes.QueueArn --output text)
awslocal sns subscribe --topic-arn $RESTAURANT_ORDER_ACCEPTED_ARN --protocol sqs --notification-endpoint $ORDER_ARN
awslocal sns subscribe --topic-arn $RESTAURANT_ORDER_REJECTED_ARN --protocol sqs --notification-endpoint $ORDER_ARN
awslocal sns subscribe --topic-arn $RESTAURANT_ORDER_STATUS_UPDATED_ARN --protocol sqs --notification-endpoint $ORDER_ARN

echo "LocalStack init complete."
