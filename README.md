
# Car Rental System

A simulated car rental system built with TypeScript and object-oriented principles.

The system allows customers to reserve a car of a specified type for a given date, time, and rental duration, taking into account the limited fleet capacity and existing reservations.

## Features

- Support for three car types: Sedan, SUV, and Van.
- Reservation based on car type, start date, and rental duration.
- Automatic allocation of an available vehicle.
- Prevention of overlapping reservations for the same vehicle.
- Input validation and explicit reservation outcomes.
- Unit tests covering domain logic, reservation workflows, and edge cases.

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

```bash
npm ci
```

### Available Commands

| Command | Description |
| --- | --- |
| `npm test` | Run all unit tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Generate a coverage report |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run format` | Format the codebase |
| `npm run format:check` | Check code formatting |

## Usage Example

```typescript
import { Car } from "./src/domain/Car";
import { CarType } from "./src/domain/CarType";
import { CarRentalService } from "./src/services/CarRentalService";

const rentalService = new CarRentalService([
  new Car("car-1", CarType.SUV),
  new Car("car-2", CarType.SUV),
]);

const result = rentalService.reserve({
  carType: CarType.SUV,
  startDate: new Date("2026-12-01T10:00:00Z"),
  days: 3,
});

if (result.success) {
  console.log(result.reservation);
} else {
  console.log(result.reason);
}
```

## Project Structure

```text
src/
├── domain/
│   ├── Car.ts
│   ├── CarType.ts
│   ├── DateRange.ts
│   └── Reservation.ts
├── services/
│   └── CarRentalService.ts
└── types/
    ├── ReservationRequest.ts
    └── ReservationResult.ts

tests/
├── Car.test.ts
├── DateRange.test.ts
├── Reservation.test.ts
└── CarRentalService.test.ts
```

## Architecture

The solution separates domain modeling, reservation management, and service contracts.

| Component | Responsibility |
| --- | --- |
| `Car` | Represents an individual vehicle with a unique identity and type. |
| `CarType` | Defines the supported vehicle categories. |
| `DateRange` | Represents a validated time interval and handles overlap detection. |
| `Reservation` | Associates a vehicle with a rental period and determines reservation conflicts. |
| `CarRentalService` | Manages the fleet, checks availability, and coordinates reservation creation. |
| `ReservationRequest` | Defines the input contract for a reservation request. |
| `ReservationResult` | Represents the possible outcomes of a reservation attempt. |

## Design Decisions

### Entity-based fleet model

Each vehicle is represented as an individual entity rather than maintaining only a count of available vehicles per type.

This allows availability to be tracked at the vehicle level and provides a natural extension point for additional vehicle-specific properties and constraints.

### Composition over inheritance

A single `Car` class is used for all vehicle types because the current requirements do not introduce type-specific behavior.

Creating separate subclasses for Sedan, SUV, and Van would introduce unnecessary complexity without providing a meaningful benefit at this stage.

Composition is used in the `Reservation` entity, which delegates time interval operations to `DateRange`.

### DateRange as a Value Object

Date validation and overlap detection are encapsulated in a dedicated `DateRange` class.

Internally, dates are stored as primitive timestamps rather than mutable JavaScript `Date` objects. Getters return new `Date` instances to prevent external mutations from affecting the internal state.

This keeps time-related logic independent of the reservation workflow and allows it to be tested in isolation.

### Explicit reservation outcomes

The reservation operation returns a discriminated union representing either a successful reservation or an unavailable vehicle.

Vehicle unavailability is treated as an expected business outcome rather than an exception.

Exceptions are used for invalid inputs and violations of domain invariants.

### Separation of responsibilities

The rental service coordinates the reservation workflow, while domain objects encapsulate their respective business rules.

For example, the service delegates conflict detection to `Reservation`, which in turn delegates interval comparison to `DateRange`.

## Business Rules and Assumptions

- A rental day represents exactly 24 hours.
- Rental duration must be a positive integer.
- A reservation is assigned to a specific vehicle for the entire rental period.
- Vehicles are allocated on a first-available basis.
- Reservation periods are represented as half-open intervals `[start, end)`.
- Back-to-back reservations are allowed.
- Vehicle IDs must be unique within the fleet.
- Reservations in the past are permitted as part of the simulation.
- Date comparisons are based on absolute timestamps, independent of local time zones.

Two reservation periods overlap when:

```typescript
existingStart < requestedEnd &&
existingEnd > requestedStart
```

Using strict comparisons allows a new reservation to start exactly when an existing reservation ends.

## Testing

The solution uses Vitest to verify behavior at both the domain and service levels.

Test scenarios include:

- Domain entity validation.
- Date interval validation and immutability.
- Partial, complete, and adjacent interval overlaps.
- Successful reservations for supported vehicle types.
- Fleet capacity constraints.
- Prevention of conflicting reservations.
- Allocation of alternative available vehicles of the requested type.
- Invalid reservation requests.

## Limitations and Trade-offs

The implementation intentionally prioritizes domain correctness, readability, and testability over infrastructure and production readiness.

### In-memory storage

Vehicles and reservations are stored in memory. Data is not persisted between application runs.

A repository abstraction was not introduced because the current implementation does not require alternative storage mechanisms.

### Performance

Availability is determined by iterating over vehicles and checking their existing reservations.

The worst-case time complexity of a reservation request is O(C + C × R), where C is the number of vehicles and R is the total number of reservations.

This approach is sufficient for a small simulated fleet but would require more efficient indexing at a larger scale.

### Concurrency

Reservation creation is synchronous within a single service instance.

The implementation does not provide concurrency control across multiple processes or service instances. A production system would require transactional consistency and mechanisms to prevent concurrent double bookings.

### Scope

The solution focuses on the core reservation logic. A user interface, HTTP API, database, authentication, pricing, and cancellation workflows are intentionally outside the current scope.

## Potential Improvements

If the system were to evolve into a production application, potential improvements would include:

- Persistent storage and repository abstractions.
- Transactional reservation creation.
- Indexing reservations by vehicle ID.
- Reservation cancellation and modification.
- Vehicle maintenance and availability constraints.
- Configurable vehicle allocation strategies.
- Integration with an HTTP API and user interface.
