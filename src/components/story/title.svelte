<div class="outer-container">
	<h1 class="title">Who's in a name?</h1>
</div>

<style>
	.outer-container {
		position: relative;
		width: 100%;
		margin: 5% auto 0;
		text-align: center;
		background-color: #fdfaf4;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 1rem;
		box-sizing: border-box;
	}

	h1 {
		font-size: clamp(2.2rem, 7vw, 4rem);
		font-size: clamp(24px, 40vw, 50px);
		font-weight: 600;
		margin: 0;
		width: 100%;
		max-width: 100%;
		font-family:  var(--font-sans), "Carnaby Street Blowout";
		color: #000000;
		padding: 1%;
		box-sizing: border-box;
		border-radius: 6px;
		letter-spacing: .04rem;
		line-height: 1.1;
	}

	@media (max-width: 600px) {
		.outer-container {
			margin-top: 8%;
			padding: 0.5rem;
		}

		h1 {
			font-size: clamp(2rem, 10vw, 3rem);
			letter-spacing: 0;
		}
	}
</style>