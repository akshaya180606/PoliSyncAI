package com.polisync.polisync;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class PolisyncApplicationTests extends AbstractIntegrationTest {

	@Test
	void contextLoadsAndMigrationsApply() {
		assertThat(userRepository.count()).isZero();
	}

}
