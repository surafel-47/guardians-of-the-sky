


$(document).ready(function () {
    const joystickHandle = $('.joystick-handle');
    const angleDisplay = $('#angle');
    const $player = $('.player');
    const $bullet = $('.bullet');
    const livesDisplay = $('#livesDisplay');
    const scoreDisplay = $('#scoreDisplay');




    let livesCounter = 5;

    const hearts = '❤️'.repeat(livesCounter);
    livesDisplay.text(hearts);



    let fireVolume = 0.1;
    let obstacleVolume = 0.2;
    let explosionVolume = 0.9;
    let bgVolume=0.5;
    let isFiring = false;
    let joyStickAngle = 0;
    let score = 0;
    let gameOver = false;
    var highestScore = localStorage.getItem("highestScore") || 0; // Fetch highest score from local storage
    $("#scoreDisplay").text("Score: 0"); // Initialize score display
    $(".highestScore").text("Highest Score: " + highestScore); // Display highest score

    const sensitivity = 1; // Adjust this value to control sensitivity of JoyStick (0.1-1 recommended)


    let isDragging = false;
    let centerX, centerY;









    const Bgaudio = new Audio('./assets/audio/bgMusic.mp3');
    Bgaudio.loop = true; // Optional: loop the audio
    Bgaudio.volume=bgVolume;
    



    let isMuted = false;

    function toggleMute() {
      isMuted = !isMuted; // Toggle the mute state

      if (isMuted) {
        fireVolume = 0;
        obstacleVolume = 0;
        explosionVolume = 0;
        bgVolum=0;
        
      } else {
        fireVolume = 0.1;
        obstacleVolume = 0.2;
        explosionVolume = 0.9;
        bgVolume=0.5;
        Bgaudio.play();
      }
    }






    // Event listener for "M" key press
    $(document).on('keydown', function (e) {
      if (e.key === 'm' || e.key === 'M') {
        toggleMute();
      }
    });




    $(document).on("keydown", function (e) {
      if (e.key === " " || e.key === "Spacebar") {
        location.reload(); // Reload the page
      }
    });










    // Timer function to increase score every 1s
    let intervalId; // Variable to store the interval ID

    // Timer function to increase score every 1s
    function timerFunction() {
      intervalId = setInterval(() => {
        if (!gameOver) {
          score += 0.1; // Increase score by 1 every 100ms (adjust as needed)
          scoreDisplay.text(`Score: ${score.toFixed(1)}`); // Update the score display
        } else {
          clearInterval(intervalId); // Cancel the interval when gameOver is true


          if (score > highestScore) {
            highestScore = score.toFixed(1); // Update highest score
            localStorage.setItem("highestScore", highestScore); // Save highest score to local storage
            $(".highestScore").text("Highest Score: " + highestScore); // Update highest score display
          }


          setTimeout(function () {
            $(".gameOverDiv").css("display", "flex");
          }, 1000);

          // Display the current score in the "Your Score" div
          $(".yourScore").text("Your Score: " + score.toFixed(0));
        }
      }, 100);
    }

    // Call the timerFunction to start increasing the score
    timerFunction();




























    $('.joystick-base').on('mouseenter', function () {
      $(document).on('mousemove touchmove', moveJoystick);
    });

    $('.joystick-base').on('mouseleave', function () {
      $(document).off('mousemove touchmove', moveJoystick);
      resetJoystick();
    });

    function moveJoystick(event) {
      const basePosition = $('.joystick-base').offset();
      const centerX = basePosition.left + $('.joystick-base').width() / 2;
      const centerY = basePosition.top + $('.joystick-base').height() / 2;

      const clientX = event.type === 'mousemove' ? event.clientX : event.originalEvent.touches[0].clientX;
      const clientY = event.type === 'mousemove' ? event.clientY : event.originalEvent.touches[0].clientY;

      let dx = (clientX - centerX) * sensitivity;
      let dy = (clientY - centerY) * sensitivity;

      const angle = Math.atan2(dy, dx) * (180 / Math.PI);
      const distance = Math.min(Math.sqrt(dx * dx + dy * dy), ($('.joystick-base').width() / 2) - ($('.joystick-handle').width() / 2));

      dx = distance * Math.cos(angle * (Math.PI / 180));
      dy = distance * Math.sin(angle * (Math.PI / 180));

      $('.joystick-handle').css({
        top: `calc(50% + ${dy}px)`,
        left: `calc(50% + ${dx}px)`,
        transform: 'translate(-50%, -50%)'
      });

      joyStickAngle = -angle;

      // Clamp the angle between 0 and 70 degrees
      if (joyStickAngle < 0) joyStickAngle = 0;
      if (joyStickAngle > 70) joyStickAngle = 70;

      $player.css({
        transform: `rotate(${-joyStickAngle}deg)`
      });
    }

    function resetJoystick() {
      $('.joystick-handle').css({
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)'
      });

      joyStickAngle = 0;
      $player.css({
        transform: `rotate(${-joyStickAngle}deg)`
      });
    }















    $(document).on('click', function (e) {
      if (e.button === 0 && !isFiring) { // e.button === 0 checks for left click
        isFiring = true;
        fire();
      }
    });


    function fire() {
      // console.log('Firing at angle:', joyStickAngle);



      const fireAudio = new Audio('./assets/audio/fire.mp3');
      fireAudio.volume = fireVolume; // Adjust volume as needed

      // Play obstacle audio
      fireAudio.play();

      // Add recoil effect with smooth transition
      $player.css({
        transform: `rotate(${-joyStickAngle}deg) translateX(-10px)`,
        transition: 'transform 0.1s ease-out'
      });
      setTimeout(() => {
        $player.css({
          transform: `rotate(${-joyStickAngle}deg) translateX(0)`,
          transition: 'transform 0.1s ease-out'
        });
        isFiring = false;
      }, 100);

      const fireAnimation = $('<div class="fireAnimation"></div>');
      $player.append(fireAnimation);

      // Load and play the fire animation (assuming using Lottie)
      const fireAnim = bodymovin.loadAnimation({
        container: fireAnimation[0],
        renderer: 'svg',
        loop: false,
        autoplay: true,
        path: './assets/rocketFuel.json'
      });


      // Remove the fire animation after a short delay (e.g., 500 milliseconds)
      setTimeout(() => {
        fireAnimation.remove();
      }, 100);

      const bullet = $('<div class="bullet"></div>');
      $('.playAreaContainer').append(bullet);

      // Get player's position
      const playerPosition = $player.position();

      // Calculate bullet trajectory
      const bulletAngleRad = joyStickAngle * (Math.PI / 180);
      const bulletSpeed = 20; // Adjust speed as needed
      const bulletXSpeed = bulletSpeed * Math.cos(bulletAngleRad);
      const bulletYSpeed = bulletSpeed * Math.sin(bulletAngleRad);

      // console.log("X:" + bulletXSpeed + "    Y:" + bulletYSpeed);

      // Set initial position of bullet
      bullet.css({
        transform: `rotate(${-joyStickAngle}deg)`,
        top: playerPosition.top + $player.height() / 1.2,
        left: playerPosition.left + $player.width() / 2
      });

      const bulletPosition = bullet.position();
      var bulletX = bulletPosition.left;
      var bulletY = bulletPosition.top;
      // Move the bullet across the screen
      const bulletMove = setInterval(() => {

        bulletX = bulletX + bulletXSpeed;
        bulletY = bulletY - bulletYSpeed; // Subtract for y-axis since top is 0
        // console.log("Bullet Pos in x and y " + bulletX + "    " + bulletY);
        bullet.css({
          top: bulletY,
          left: bulletX,
        });

        // Check if bullet is out of screen
        if (bulletX > window.innerWidth - 100 || bulletY < -100) {
          bullet.remove();
          clearInterval(bulletMove);
        }
      }, 10);
    }











    let obstacleSpeed=10;


    function generateObstacle() {
      // Create audio element
      const obstacleAudio = new Audio('./assets/audio/jetEngine.mp3');
      obstacleAudio.volume = obstacleVolume; // Adjust volume as needed


      obstacleSpeed=obstacleSpeed+1;

      const obstaclePlaneContainer = $(`
  <div class="obstaclePlaneContainer">
    <div class="rocketFuel" id="rocketFuel"></div>
    <div class="planeImageArea">
      <img class="planeImg" src="./assets/plane.png" alt="Plane" />
      <div class="planeCollusionArea"></div>
    </div>
  </div>
`);

      // Randomize the spawn height
      const randomHeight = Math.floor(Math.random() * ($(window).height() - 400));
      obstaclePlaneContainer.css({
        top: `${randomHeight}px`,
        right: '-200px',
      });

      $('.playAreaContainer').append(obstaclePlaneContainer);

      // Load and play the Lottie animation
      lottie.loadAnimation({
        container: obstaclePlaneContainer.find('#rocketFuel')[0], // the dom element
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: './assets/rocketfuel.json' // the path to the animation json
      });

      // Play obstacle audio
      obstacleAudio.play();

      

      // Move the obstacle from right to left
      const obstacleMove = setInterval(() => {
        const obstaclePosition = obstaclePlaneContainer.position();
        const obstacleX = obstaclePosition.left - obstacleSpeed; // Adjust speed as needed

       

        if (obstacleX == -20) {
          obstacleAudio.pause();
        }

        if (obstacleX < -100 && obstacleX != -20) {
          obstacleAudio.pause();
          obstaclePlaneContainer.remove();
          clearInterval(obstacleMove);
          livesCounter--;
          updateLivesDisplay();
        } else {
          obstaclePlaneContainer.css({
            left: `${obstacleX}px`
          });
        }

        if (livesCounter == 0) {
          gameOver = true;
        }
      }, 20);




    }

    // Generate a new obstacle every 2 seconds
    setInterval(generateObstacle, 2000);





    function updateLivesDisplay() {
      if (livesCounter >= 0) {
        livesDisplay.text(''); // Clear existing content
        const hearts = '❤️'.repeat(livesCounter); // Create heart emojis based on livesCounter
        livesDisplay.text(hearts); // Update the div content with heart emojis
      }

    }

    // Call the function to initially display the lives






















    function checkCollisions() {
      $('.bullet').each(function () {
        const bullet = $(this);
        const bulletOffset = bullet.offset();
        const bulletX = bulletOffset.left + bullet.width() / 2;
        const bulletY = bulletOffset.top + bullet.height() / 2;

        $('.obstaclePlaneContainer').each(function () {
          const obstacle = $(this);
          const obstacleOffset = obstacle.offset();
          const obstacleWidth = obstacle.width();
          const obstacleHeight = obstacle.height();

          // Check if bullet is within obstacle bounds
          if (bulletX > obstacleOffset.left && bulletX < obstacleOffset.left + obstacleWidth &&
            bulletY > obstacleOffset.top && bulletY < obstacleOffset.top + obstacleHeight) {


            const explosionAudio = new Audio('./assets/audio/explosion.mp3');
            explosionAudio.volume = explosionVolume; // Adjust volume as needed

            explosionAudio.play();

            // Remove bullet and obstacle
            bullet.remove();
            obstacle.remove();

            // Create and display explosion animation
            const explosion = $('<div class="explosion"></div>');
            $('body').append(explosion);

            // Set explosion position to center of obstacle
            explosion.css({
              width: 200,
              height: 200,
              position: 'absolute',
              top: obstacleOffset.top + obstacleHeight / 2,
              left: obstacleOffset.left + obstacleWidth / 2,
              transform: 'translate(-50%, -50%)'
            });

            lottie.loadAnimation({
              container: explosion[0],
              renderer: 'svg',
              loop: false,
              autoplay: true,
              path: './assets/explosion.json', // Path to your explosion animation JSON
              rendererSettings: {
                preserveAspectRatio: 'xMidYMid slice'
              }
            }).addEventListener('complete', function () {
              explosion.remove();
            });
          }
        });
      });
    }

    // Call checkCollisions function at regular intervals
    setInterval(checkCollisions, 10);
  });