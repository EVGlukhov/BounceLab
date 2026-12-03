#include <emscripten/bind.h>

class Ball {
  public:
    double getY() const {
      return y_;
    }
 
    bool step(double deltaTime, double gravity, double floorY, double restitution) {
      bool collided = false;

      velocityY_ += gravity * deltaTime;
      y_ += velocityY_ * deltaTime;

      if (y_ < radius_) {
        y_ = radius_;
        velocityY_ = -velocityY_ * restitution;
        collided = true;
      }

      if (y_ + radius_ > floorY) {
        y_ = floorY - radius_;
        velocityY_ = -velocityY_ * restitution;
        collided = true;
      }

      return collided;
    }

    private:
      static constexpr double radius_ = 36.0;
      double y_ = radius_;
      double velocityY_ = 0.0;
};

EMSCRIPTEN_BINDINGS(bouncelab_physics) {
  emscripten::class_<Ball>("Ball")
    .constructor<>()
    .function("step", &Ball::step)
    .function("getY", &Ball::getY);
}