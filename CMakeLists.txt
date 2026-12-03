cmake_minimum_required(VERSION 3.20)

project(BounceLabPhysics LANGUAGES CXX)

add_executable(physics physics/physics.cpp)

target_compile_features(physics PRIVATE cxx_std_17)

target_link_options(physics PRIVATE 
  "--bind"
  "-sMODULARIZE=1"
  "-sEXPORT_ES6=1"
  "-sEXPORT_NAME=createPhysicsModule"
)

set_target_properties(physics PROPERTIES
  SUFFIX ".js"
  RUNTIME_OUTPUT_DIRECTORY "${CMAKE_SOURCE_DIR}/public/wasm"
)