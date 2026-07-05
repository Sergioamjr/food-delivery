## IFood (temporary name)

### Goal

This project has the objective to apply different technologies and architectures that I've been studing lately, such as:

- AWS (ECS EC2, RDS, SQS, SNS, API Gateway, S3, CloudFront)
- Microservices
- Event-Driven Architecture
- GraphQL.

### Solution

It offers the main features in a delivery food app, combining the view of the client, restaurant and delivery person.

All the data will be mocked, it won't require authentication or user creation to be used. Any one can use and visualize and manage the flow in the app.

### User Flow

In the first view in the left side of the screen, an user can navigate through the restaurants, see their menu, add the items in the card and order them. There will be possible to create multiple orders. It won't be possible to order items from different restaurants in the same order.

Once an order is created, in the second view in the middle of the screen, the restaurant will receive the order and they have the option to accept or reject the order.

In case a order is accepted, the client order status is changed to preparing and the restaurant will have the option to cancel the order or mark as done and ready to be picked up by the delivery guy. This should update client order status as well.

In case a order is rejected, the restaurant can add an optional description for the reason, it should be displayed in the client order with the status cancaled.

In the third view in the right side of the screen, there will be a queue of ready to pick up orders. Once an order is picked, it should change the status of the client and restaurant orders. Once the delivery order is marked as deliveryied, all the other orders should be updated.

We can use graphql subscription to implement this real-time events.

The same user will be able to interact within these 3 views.

An user won't be able to see and interact with orders created by other users.

### Services

The main services are order-service, restaurant-service and delivery-service. The payment-service won't validate or process anything thing real, it will always return 200 ok for all the orders, therefore, it won't be necessary to the user to enter a credit card or other payment method, just clicking in submit order button.

The notification-service won't be used for now.

An user will be created and logged automatically when they access the app, it's not necessary to enter the name, email, password, all of these will be mocked randomly.

### Implementation steps

Lets implement the API first in this order.

- User-service.
- Order-service.
- Payment-service.
- Restaurant-service.
- Delivery-service.

The UI will be done later in this order:

- Client view.
- Restaurant View.
- Delivery View.

Since all of these views will be displayed in the same page, it won't be possible to have different routes and urls. We need to conditionally show the content based in a local state.
